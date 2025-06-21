'use client'

import Select from '@/app/components/ui/select'
import { CheckboxOption, Variable, createEmptyChildPrice, createEmptyImage, createEmptyPrice, createEmptyRoomType, createEmptyTour, createEmptyTourRoom } from '@/app/lib/utils'
import { useState, useEffect } from 'react'
import { upsert } from '@/app/api/actions/upsert'
import ClearIcon from '@mui/icons-material/Clear'
import { useRouter } from 'next/navigation'
import RichTextEditor from '@/app/components/ui/rich-text-editor'
import DatePicker from '@/app/components/ui/date-picker'
import TextField from '@/app/components/ui/text-field'
import Rating from '@/app/components/ui/rating'
import { mealOptions, offerOptions, propertyAmenities, propertyTypeOptions, roomAmenities, transportOptions, Option, tourTransportOptions } from '@/app/lib/options'
import { JSONContent } from '@tiptap/react'
import NextImage from 'next/image'
import dayjs, { Dayjs } from 'dayjs'
import { Property, Room_Type, Tour, Image, PropertyType, Tour_Room, Price, Child_Price, Transport } from '@prisma/client'
import Collapsable from '@/app/components/ui/collapsable'
import AddIcon from '@mui/icons-material/Add'
import DeclineButton from '@/app/components/ui/decline-button'
import ApproveButton from '@/app/components/ui/approve-button'
import ConfirmationDialog from '@/app/components/ui/confirmation-dialog'
import Tooltip from '@/app/components/ui/tooltip'
import Checkbox from '@/app/components/ui/checkbox'
import React from 'react'
import Alert from '@/app/components/ui/alert'
import ChildFriendlyIcon from '@mui/icons-material/ChildFriendly'
import Slider from '@/app/components/ui/slider'
import Tab from '@/app/components/ui/tab'
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks'
import { deleteProperty } from '@/app/api/actions/delete'
import Button from '@/app/components/ui/button'
import FilterButton from '@/app/components/ui/filter-button'
import GoogleMap from '@/app/components/ui/map'

export default function Style({ newProperty, paramProperty, paramImages, paramTours, paramRooms, paramTourRooms, paramPrices, paramChildPrices }: { newProperty: boolean, paramProperty: Property, paramImages: Image[], paramTours: Tour[], paramRooms: Room_Type[], paramTourRooms: Tour_Room[], paramPrices: Price[], paramChildPrices: Child_Price[] }) {
    const [property, setProperty] = useState<Property>(paramProperty)
    const [images, setImages] = useState<Image[]>(paramImages)
    const [tours, setTours] = useState<Tour[]>(paramTours)
    const [rooms, setRooms] = useState<Room_Type[]>(paramRooms)
    const [tourRooms, setTourRooms] = useState<Tour_Room[]>(paramTourRooms)
    const [prices, setPrices] = useState<Price[]>(paramPrices)
    const [childPrices, setChildPrices] = useState<Child_Price[]>(paramChildPrices)

    const [currentTour, setCurrentTour] = useState<number | undefined>(undefined)

    const [showDeleteDialog, setShowDeleteDialog] = useState(false)

    const router = useRouter()

    const [pending, setPending] = useState<boolean>(false)
    const [alert, setAlert] = useState<boolean>(false)
    const [alertMessage, setAlertMessage] = useState<string>('')

    // Handle creating new tour rooms when rooms or tours change
    useEffect(() => {
        const newTourRooms: Tour_Room[] = []
        const updatedTourRooms: Tour_Room[] = []

        // Create a map of valid room-tour combinations
        const validCombinations = new Set<string>()
        tours.forEach(tour => {
            rooms.forEach(room => {
                validCombinations.add(`${room.id}-${tour.id}`)
            })
        })

        // Filter out tour rooms that no longer have valid combinations
        tourRooms.forEach(tr => {
            if (validCombinations.has(`${tr.room_id}-${tr.tour_id}`)) {
                updatedTourRooms.push(tr)
            }
        })

        // Create new tour rooms for missing combinations
        tours.forEach(tour => {
            rooms.forEach(room => {
                const exists = tourRooms.some(tr => tr.room_id == room.id && tr.tour_id == tour.id)

                if (!exists) {
                    const newTourRoom: Tour_Room = createEmptyTourRoom(tour.id, room.id)
                    newTourRooms.push(newTourRoom)
                    updatedTourRooms.push(newTourRoom)
                }
            })
        })

        // Update tour rooms if there are any changes
        if (newTourRooms.length > 0 || tourRooms.length != updatedTourRooms.length) {
            setTourRooms(updatedTourRooms)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rooms, tours])

    async function handleSubmit(): Promise<void> {
        for (const tour of tours) {
            if (!tour.start_date || !dayjs(tour.start_date).isValid()) {
                setAlert(true)
                setAlertMessage('Datum polaska je neispravan!')
                return
            }
            if (!tour.end_date || !dayjs(tour.end_date).isValid()) {
                setAlert(true)
                setAlertMessage('Datum povratka je neispravan!')
                return
            }
            if (tour.end_date < tour.start_date) {
                setAlert(true)
                setAlertMessage('Datum povratka je pre datuma polaska!')
                return
            }
        }

        for (const room of rooms) {
            if (room.max_adults > room.capacity) {
                setAlert(true)
                setAlertMessage('Maksimalan broj odraslih je veći od kapaciteta sobe!')
                return
            }
            if (room.max_children > room.capacity - room.min_adults) {
                setAlert(true)
                setAlertMessage('Maksimalan broj dece je veći od kapaciteta sobe!')
                return
            }
            if (2 * room.double_beds + room.single_beds + room.sofa_beds != room.capacity) {
                setAlert(true)
                setAlertMessage('Kapacitet sobe se ne podudara sa kapacitetom kreveta!')
                return
            }
        }

        setPending(true)
        const error = await upsert({ property, rooms, tours, images, tourRooms, prices, childPrices })
        if (error) {
            setAlert(true)
            setAlertMessage(error)
        }
        setPending(false)
    }

    async function handleDelete(): Promise<void> {
        if (!newProperty) {
            const error = await deleteProperty(property.id)
            if (error) {
                setAlert(true)
                setAlertMessage(error)
                setShowDeleteDialog(false)
                return
            }
        }
        router.push('/pages/manage-posts')
    }

    return (
        <div className='p-5 sm:p-8 sm:pt-12'>
            <form className='space-y-5'>
                <PropertySection property={new Variable(property, setProperty)} />
                <Images property={property} images={new Variable(images, setImages)} />
                <Rooms property={property} rooms={new Variable(rooms, setRooms)} />
                <Tours property={property} tours={new Variable(tours, setTours)} onOpenPrice={(tourIndex: number) => setCurrentTour(tourIndex)} />
                <Footer isPending={pending} handleSubmit={handleSubmit} handleDelete={() => setShowDeleteDialog(true)} alert={new Variable(alert, setAlert)} alertMessage={alertMessage} />
            </form >
            {currentTour != undefined && <Prices
                tour={tours[currentTour]}
                rooms={rooms}
                tourRooms={new Variable(tourRooms, setTourRooms)}
                prices={new Variable(prices, setPrices)}
                childPrices={new Variable(childPrices, setChildPrices)}
                onClose={() => setCurrentTour(undefined)}
                property={property}
            />}
            {showDeleteDialog && <ConfirmationDialog
                onClose={() => setShowDeleteDialog(false)}
                onConfirm={handleDelete}
                title='Brisanje objekta'
                message='Da li ste sigurni da želite da obrišete ovaj oglas? Ova akcija je nepovratna.'
            />}
        </div>
    )
}

function PropertySection({ property }: { property: Variable<Property> }) {
    const textFields = [
        { key: 'name', label: 'Ime Objekta' },
        { key: 'country', label: 'Država' },
        { key: 'location', label: 'Lokacija' }
    ]

    const handlePropertyChange = <T extends keyof Property>(field: T, value: Property[T]) => {
        property.set({ ...property.get, [field]: value })
    }

    return (
        <Collapsable title='Informacije o Objektu'>
            <div className='grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-5 p-5'>
                <div className='space-y-5'>
                    {textFields.map((item) => (
                        <Field key={item.key} label={item.label}>
                            <TextField
                                value={String(property.get[item.key as keyof Property])}
                                onChange={(value: string) => handlePropertyChange(item.key as keyof Property, value)}
                                className='py-3.5 text-center'
                            />
                        </Field>
                    ))}
                    <Field label='Max Uzrast Dece'>
                        <TextField
                            value={property.get.max_child_age}
                            type='number'
                            onChange={(value: number) => handlePropertyChange('max_child_age', value)}
                            className='py-3.5 text-center'
                        />
                    </Field>
                    <Field label='Tip Objekta'>
                        <Select
                            options={propertyTypeOptions.map(option => ({ label: option.label, value: option.key }))}
                            selectedOption={new Variable(String(property.get.type), (value) => handlePropertyChange('type', value as PropertyType))}
                        />
                    </Field>
                    <Field label='Broj Zvezdica'>
                        <Rating
                            value={property.get.stars}
                            onChange={(value) => { if (value != null) handlePropertyChange('stars', value) }}
                            className='justify-center'
                        />
                    </Field>
                    <Field label='Benefiti Objekta'>
                        <div className='grid gap-4'>
                            {propertyAmenities.map((amenity) => (
                                <AmenityButton
                                    key={amenity.key}
                                    amenity={amenity}
                                    isActive={property.get[amenity.key as keyof Property] == true}
                                    onClick={() => handlePropertyChange(amenity.key as keyof Property, !property.get[amenity.key as keyof Property])}
                                />
                            ))}
                        </div>
                    </Field>
                </div>
                <div className='space-y-5 sm:col-span-2 lg:col-span-3'>
                    <Field label='Opis Objekta'>
                        <Description content={property.get.description as JSONContent} onChange={(content) => handlePropertyChange('description', content)} />
                    </Field>
                    <Field label='Lokacija na Mapi'>
                        <GoogleMap
                            interactive={true}
                            latitude={property.get.map_latitude}
                            longitude={property.get.map_longitude}
                            onPlaceSelect={(lat, lng) => {
                                handlePropertyChange('map_latitude', lat)
                                handlePropertyChange('map_longitude', lng)
                            }}
                            className='space-y-2.5'
                        />
                    </Field>
                    <Field label='Plan Putovanja'>
                        <Description content={property.get.additional_info as JSONContent} onChange={(content) => handlePropertyChange('additional_info', content)} />
                    </Field>
                </div>
            </div>
        </Collapsable>
    )
}

function Images({ property, images }: { property: Property, images: Variable<Image[]> }) {
    const [imageToDelete, setImageToDelete] = useState<string | undefined>(undefined)

    const handleAddImage = () => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/*'
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0]
            if (file) {
                const reader = new FileReader()
                reader.onload = (e) => {
                    const newImage: Image = createEmptyImage(property.id, e.target?.result as string)
                    images.set([...images.get, newImage])
                }
                reader.readAsDataURL(file)
            }
        }
        input.click()
    }

    const handleDeleteImage = (id: string) => {
        images.set(images.get.filter(image => image.id != id))
    }

    return (
        <Collapsable title='Slike'>
            <div className='grid sm:grid-cols-3 md:grid-cols-4 gap-3.5 p-5'>
                {images.get.map((image, i) => (
                    <div key={i} className='relative h-36 shadow hover:shadow-hover rounded overflow-hidden transition-shadow duration-200'>
                        <NextImage
                            src={image.image_url}
                            alt='Slika objekta'
                            className='object-cover'
                            fill={true}
                            sizes='(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw'
                        />
                        <RemoveButton onClick={() => setImageToDelete(image.id)} />
                    </div>
                ))}
                <AddButton onClick={handleAddImage} className='h-36' />
                {imageToDelete && <ConfirmationDialog
                    onClose={() => setImageToDelete(undefined)}
                    onConfirm={() => handleDeleteImage(imageToDelete)}
                    title='Brisanje Slike'
                    message='Da li ste sigurni da želite da obrišete ovu sliku?'
                />}
            </div>
        </Collapsable>
    )
}

function Rooms({ property, rooms }: { property: Property, rooms: Variable<Room_Type[]> }) {
    const [roomToDelete, setRoomToDelete] = useState<string | undefined>(undefined)

    const handleDeleteRoom = (roomId: string) => {
        rooms.set(rooms.get.filter(room => room.id != roomId))
    }

    const handleRoomChange = <T extends keyof Room_Type>(roomId: string, field: T, value: Room_Type[T]) => {
        rooms.set(rooms.get.map(room => room.id == roomId ? { ...room, [field]: value } : room))
    }

    const handleAddRoom = () => {
        const newRoom: Room_Type = createEmptyRoomType(property.id)
        rooms.set([...rooms.get, newRoom])
    }

    return (
        <Collapsable title='Tipovi Soba'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-5 p-5'>
                {rooms.get.map((room, i) => (
                    <RoomCard
                        key={i}
                        room={room}
                        onDelete={() => setRoomToDelete(room.id)}
                        onRoomChange={handleRoomChange}
                    />
                ))}
                <AddButton onClick={handleAddRoom} className='min-h-[545px]' />
                {roomToDelete && <ConfirmationDialog
                    onClose={() => setRoomToDelete(undefined)}
                    onConfirm={() => handleDeleteRoom(roomToDelete)}
                    title='Brisanje Sobe'
                    message='Da li ste sigurni da želite da obrišete ovu sobu?'
                />}
            </div>
        </Collapsable>
    )
}

function RoomCard({ room, onDelete, onRoomChange }: {
    room: Room_Type,
    onDelete: () => void,
    onRoomChange: <T extends keyof Room_Type>(roomId: string, field: T, value: Room_Type[T]) => void
}) {
    const textFields = [
        { key: 'size', label: 'Veličina (m²)' },
        { key: 'double_beds', label: 'Br. Bračnih Kreveta' },
        { key: 'single_beds', label: 'Br. Standardnih Kreveta' },
        { key: 'sofa_beds', label: 'Br. Pomoćnih Ležaja' }
    ]

    return (
        <div className='relative border rounded p-4 shadow hover:shadow-hover transition-shadow duration-200 grid gap-5'>
            <SectionTitle title='Soba' />
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                <div className='space-y-5'>
                    <Field label='Ime Sobe'>
                        <TextField
                            value={room.name}
                            onChange={(value: string) => onRoomChange(room.id, 'name', value)}
                            className='py-3.5 text-center'
                        />
                    </Field>

                    {textFields.map((item) => (
                        <Field key={item.key} label={item.label}>
                            <TextField
                                type='number'
                                value={Number(room[item.key as keyof Room_Type])}
                                onChange={(value: number) => onRoomChange(room.id, item.key as keyof Room_Type, value)}
                                className='py-3.5 text-center'
                            />
                        </Field>
                    ))}
                </div>

                <div className='space-y-5'>
                    <Field label='Kapacitet' tooltip='Kapacitet sobe je zbir minimalnog broja odraslih osoba i maksimalnog broja dodatnih osoba koje mogu da rezervišu ovu sobu.'>
                        <div className='flex items-center gap-4'>
                            <TextField
                                value={room.min_adults}
                                type='number'
                                onChange={(value: number) => onRoomChange(room.id, 'min_adults', value)}
                                className='py-3.5 text-center'
                            />
                            <span className='text-3xl font-medium'>+</span>
                            <TextField
                                value={room.capacity - room.min_adults}
                                type='number'
                                onChange={(value: number) => onRoomChange(room.id, 'capacity', value + room.min_adults)}
                                className='py-3.5 text-center'
                            />
                        </div>
                    </Field>
                    <Field label='Max Br. Odraslih'>
                        <TextField
                            value={room.max_adults}
                            type='number'
                            onChange={(value: number) => onRoomChange(room.id, 'max_adults', value)}
                            className='py-3.5 text-center'
                        />
                    </Field>
                    <Field label='Max Br. Dece'>
                        <TextField
                            value={room.max_children}
                            type='number'
                            onChange={(value: number) => onRoomChange(room.id, 'max_children', value)}
                            className='py-3.5 text-center'
                        />
                    </Field>
                    <Field label='Beba Na Bračnom Krevetu' tooltip='Jedna beba 0-2 godine se ne računa u kapacitetu sobe i kalkulaciji cene.'>
                        <Checkbox
                            id={room.id + 'additional_baby'}
                            option={new CheckboxOption(
                                new Variable(room.additional_baby, (value) => onRoomChange(room.id, 'additional_baby', value)),
                                'Besplatna Beba',
                                <ChildFriendlyIcon fontSize='small' />
                            )}
                        />
                    </Field>
                </div >
            </div >
            <Field label='Benefiti Sobe'>
                <div className='grid grid-cols-2 gap-4'>
                    {roomAmenities.map((amenity) => (
                        <AmenityButton
                            key={amenity.key}
                            amenity={amenity}
                            isActive={room[amenity.key as keyof Room_Type] == true}
                            onClick={() => onRoomChange(room.id, amenity.key as keyof Room_Type, !room[amenity.key as keyof Room_Type])}
                        />
                    ))}
                </div>
            </Field>
            <RemoveButton onClick={onDelete} />
        </div >
    )
}

function Tours({ property, tours, onOpenPrice }: { property: Property, tours: Variable<Tour[]>, onOpenPrice: (tourIndex: number) => void }) {
    const [tourToDelete, setTourToDelete] = useState<string | undefined>(undefined)

    const handleTourChange = <T extends keyof Tour>(index: number, field: T, value: Tour[T]) => {
        tours.set(tours.get.map((tour, i) =>
            i == index ? { ...tour, [field]: value } : tour
        ))
    }

    const handleAddTour = () => {
        const newTour: Tour = createEmptyTour(property.id)
        tours.set([...tours.get, newTour])
    }

    const handleDeleteTour = (tourId: string) => {
        tours.set(tours.get.filter(t => t.id != tourId))
    }

    return (
        <Collapsable title='Aranžmani'>
            <div className='grid gap-5 p-5'>
                {tours.get.map((tour, i) => (
                    <TourCard
                        key={i}
                        index={i}
                        tour={tour}
                        onDelete={() => setTourToDelete(tour.id)}
                        onTourChange={handleTourChange}
                        onOpenPrice={onOpenPrice}
                    />
                ))}
                <AddButton onClick={handleAddTour} className='min-h-[545px]' />
                {tourToDelete && <ConfirmationDialog
                    onClose={() => setTourToDelete(undefined)}
                    onConfirm={() => handleDeleteTour(tourToDelete)}
                    title='Brisanje Ture'
                    message='Da li ste sigurni da želite da obrišete ovu turu?'
                />}
            </div>
        </Collapsable>
    )
}

function TourCard({ index, tour, onDelete, onTourChange, onOpenPrice }: { index: number, tour: Tour, onDelete: () => void, onTourChange: <T extends keyof Tour>(index: number, field: T, value: Tour[T]) => void, onOpenPrice: (tourIndex: number) => void }) {
    const selectFields = [
        { key: 'meal_plan', label: 'Plan Hranjenja', options: mealOptions },
        { key: 'offer', label: 'Ponuda', options: offerOptions },
    ]

    return (
        <div className='relative border rounded p-4 shadow hover:shadow-hover transition-shadow duration-200'>
            <SectionTitle title='Tura' />
            <div className='grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-5 mt-5'>
                <div className='space-y-5'>
                    <Field label='Datum Polaska'>
                        <div className='rounded border shadow hover:shadow-hover hover:border-primary focus-within:border-primary transition-all duration-200'>
                            <DatePicker
                                date={new Variable<Dayjs | null>(dayjs(tour.start_date), (value) => onTourChange(index, 'start_date', value?.toDate() || new Date()))}
                                centered={true}
                                paddingY='2'
                            />
                        </div>
                    </Field>

                    <Field label='Datum Povratka'>
                        <div className='rounded border shadow hover:shadow-hover hover:border-primary focus-within:border-primary transition-all duration-200'>
                            <DatePicker
                                date={new Variable<Dayjs | null>(dayjs(tour.end_date), (value) => onTourChange(index, 'end_date', value?.toDate() || new Date()))}
                                centered={true}
                                paddingY='2'
                            />
                        </div>
                    </Field>

                    {selectFields.map((item) => (
                        <Field key={item.key} label={item.label}>
                            <Select
                                options={item.options.map(option => ({ label: option.label, value: option.key }))}
                                selectedOption={new Variable(String(tour[item.key as keyof Tour]), (value) => onTourChange(index, item.key as keyof Tour, value))} />
                        </Field>
                    ))}

                    {(tour.offer == 'FIRST_MINUTE' || tour.offer == 'LAST_MINUTE') && (
                        <Field label='Popust (%)'>
                            <TextField
                                value={tour.discount ? tour.discount * 100 : 0}
                                type='number'
                                onChange={(value: number) => onTourChange(index, 'discount', value / 100)}
                                className='py-3.5 text-center'
                            />
                        </Field>
                    )}

                    <Field label='Prevoz'>
                        {tourTransportOptions.map((option) => (
                            <Checkbox
                                key={option.key}
                                id={index + option.key}
                                option={new CheckboxOption(new Variable(tour[option.key as keyof Tour] as boolean, (value) => onTourChange(index, option.key as keyof Tour, value)), option.label, <option.icon />)
                                }
                            />
                        ))}
                    </Field>
                    <Button onClick={() => onOpenPrice(index)} className='space-x-1'>
                        <span>Raspoloživost i Cene</span>
                        <LibraryBooksIcon fontSize='small' />
                    </Button>
                </div>
                <Field label='Dodatni troškovi' className='sm:col-span-2 lg:col-span-3'>
                    <Description content={tour.additional_costs as JSONContent} onChange={(content) => onTourChange(index, 'additional_costs', content)} />
                </Field>
            </div>
            <RemoveButton onClick={onDelete} />
        </div>
    )
}

function Prices({ tour, rooms, tourRooms, prices, childPrices, onClose, property }: {
    tour: Tour,
    rooms: Room_Type[],
    tourRooms: Variable<Tour_Room[]>,
    prices: Variable<Price[]>,
    childPrices: Variable<Child_Price[]>,
    onClose: () => void,
    property: Property
}) {
    const [pricesCopy, setPricesCopy] = useState<Price[]>(prices.get)
    const [childPricesCopy, setChildPricesCopy] = useState<Child_Price[]>(childPrices.get)

    const [isFixedPrice, setIsFixedPrice] = useState<boolean[]>(prices.get.map(price => price.fixed_room_price != null))
    const [hasSofaAdultPrice, setHasSofaAdultPrice] = useState<boolean[]>(prices.get.map(price => price.sofa_adult_price != null))
    const [hasSingleAdultPrice, setHasSingleAdultPrice] = useState<boolean[]>(prices.get.map(price => price.single_adult_price != null))

    const [alert, setAlert] = useState<boolean>(false)

    // Initialize or update prices when tourRooms change
    useEffect(() => {
        const availableTransport: Transport[] = transportOptions.map(option => option.key as Transport)

        const updatedPrices: Price[] = []
        const updatedIsFixed: boolean[] = []
        const updatedHasSofaAdult: boolean[] = []
        const updatedHasSingleAdult: boolean[] = []

        // Keep existing prices for valid tour rooms and add new ones if needed
        tourRooms.get.forEach(tourRoom => {
            availableTransport.forEach(transport => {
                const existingPriceIndex = pricesCopy.findIndex(
                    price => price.tour_room_id == tourRoom.id && price.transport_type == transport
                )

                if (existingPriceIndex != -1) {
                    // Keep existing price
                    updatedPrices.push(pricesCopy[existingPriceIndex])
                    updatedIsFixed.push(isFixedPrice[existingPriceIndex])
                    updatedHasSofaAdult.push(hasSofaAdultPrice[existingPriceIndex])
                    updatedHasSingleAdult.push(hasSingleAdultPrice[existingPriceIndex])
                } else {
                    // Create new price
                    const newPrice: Price = createEmptyPrice(tourRoom.id, transport)
                    updatedPrices.push(newPrice)
                    updatedIsFixed.push(false)
                    updatedHasSofaAdult.push(false)
                    updatedHasSingleAdult.push(false)
                }
            })
        })

        setPricesCopy(updatedPrices)
        setIsFixedPrice(updatedIsFixed)
        setHasSofaAdultPrice(updatedHasSofaAdult)
        setHasSingleAdultPrice(updatedHasSingleAdult)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tourRooms])

    const tabs = [
        'Cene',
        'Preostale Sobe',
        'Testiranje'
    ]
    const [selectedTab, setSelectedTab] = useState<string>(tabs[0])

    const handleSubmit = () => {
        for (const tourRoom of tourRooms.get) {
            const childPricesForRoom = childPricesCopy.filter(cp => cp.tour_room_id == tourRoom.id)
            if (childPricesForRoom.length == 0) {
                continue
            }
            if (!childPricesForRoom.some(cp => cp.age_to == property.max_child_age)) {
                setAlert(true)
                return
            }
        }

        pricesCopy.forEach((price, i) => {
            if (!isFixedPrice[i]) {
                price.fixed_room_price = null
            }
            if (!hasSofaAdultPrice[i]) {
                price.sofa_adult_price = null
            }
            if (!hasSingleAdultPrice[i]) {
                price.single_adult_price = null
            }
        })

        prices.set(pricesCopy)
        childPrices.set(childPricesCopy)
        onClose()
    }

    return (
        <div className='fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50'>
            <div key={selectedTab} className='relative animate-slide-right'>
                <div className='w-fit bg-secondary overflow-none rounded-t p-2'>
                    <div className='flex gap-2'>
                        {tabs.map((tab, i) => (
                            <Tab
                                key={i}
                                label={tab}
                                selected={selectedTab == tab}
                                onClick={() => setSelectedTab(tab)}
                            />
                        ))}
                    </div>
                </div>
                <div className='bg-white shadow rounded rounded-tl-none max-w-7xl max-h-[80vh] overflow-y-auto p-7 grid gap-7'>
                    <div className='overflow-y-auto'>
                        {selectedTab == 'Cene' && (
                            <PriceTable
                                tour={tour}
                                prices={new Variable(pricesCopy, setPricesCopy)}
                                rooms={rooms}
                                tourRooms={tourRooms.get}
                                childPrices={new Variable(childPricesCopy, setChildPricesCopy)}
                                property={property}
                                isFixedPrice={new Variable(isFixedPrice, setIsFixedPrice)}
                                hasSofaAdultPrice={new Variable(hasSofaAdultPrice, setHasSofaAdultPrice)}
                                hasSingleAdultPrice={new Variable(hasSingleAdultPrice, setHasSingleAdultPrice)}
                            />
                        )}
                        {selectedTab == 'Preostale Sobe' && (
                            <AvailableRooms
                                tour={tour}
                                rooms={rooms}
                                tourRooms={tourRooms}
                            />
                        )}
                    </div>

                    <div className='flex justify-between'>
                        <DeclineButton onClick={onClose} >
                            Poništi
                        </DeclineButton>
                        <ApproveButton onClick={handleSubmit} >
                            Potvrdi
                        </ApproveButton>
                    </div>
                    <Alert enabled={alert} message={'Ukoliko postoje cene za decu, moraju pokriti ceo uzrast od 0 do ' + property.max_child_age + '!'} onClose={() => setAlert(false)} className='bottom-5' />
                </div>
            </div>
        </div>
    )
}

function AvailableRooms({ tour, rooms, tourRooms }: { tour: Tour, rooms: Room_Type[], tourRooms: Variable<Tour_Room[]> }) {
    const handleTourRoomChange = <T extends keyof Tour_Room>(index: number, field: T, value: Tour_Room[T]) => {
        tourRooms.set(tourRooms.get.map((tourRoom, i) =>
            i == index ? { ...tourRoom, [field]: value } : tourRoom
        ))
    }

    return (
        <div className='w-fit mx-auto border rounded overflow-hidden animate-fadeIn'>
            <table>
                <thead className='bg-secondary shadow'>
                    <tr>
                        {rooms.map((room, i) => {
                            return (
                                <th key={i} className='py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>
                                    {room.name.toUpperCase()}
                                </th>
                            )
                        })}
                    </tr>
                </thead>
                <tbody>
                    <tr className='divide-x'>
                        {rooms.map((room, i) => {
                            const tourRoomIndex = tourRooms.get.findIndex(tourRoom => tourRoom.room_id == room.id && tourRoom.tour_id == tour.id)
                            return (
                                <td key={i}>
                                    <TextField
                                        value={tourRooms.get[tourRoomIndex].num_rooms}
                                        type='number'
                                        onChange={(value: number) => handleTourRoomChange(tourRoomIndex, 'num_rooms', value)}
                                        className='border-none shadow-none hover:shadow-none text-center py-4'
                                    />
                                </td>
                            )
                        })}
                    </tr>
                </tbody>
            </table>
        </div>
    )
}

function PriceTable({ tour, prices, rooms, tourRooms, childPrices, property, isFixedPrice, hasSofaAdultPrice, hasSingleAdultPrice }: {
    tour: Tour,
    prices: Variable<Price[]>,
    rooms: Room_Type[],
    tourRooms: Tour_Room[],
    childPrices: Variable<Child_Price[]>,
    property: Property,
    isFixedPrice: Variable<boolean[]>,
    hasSofaAdultPrice: Variable<boolean[]>,
    hasSingleAdultPrice: Variable<boolean[]>
}) {
    const availableTransport: string[] = []
    if (tour.transport_own) availableTransport.push('OWN')
    if (tour.transport_bus) availableTransport.push('BUS')
    if (tour.transport_plane) availableTransport.push('PLANE')

    const [transportFilter, setTransportFilter] = useState<string>(availableTransport[0])

    const filteredPrices: Price[] = prices.get.filter(price => {
        const tourRoom = tourRooms.find(tr => tr.id === price.tour_room_id)
        return tourRoom?.tour_id === tour.id && price.transport_type === transportFilter
    })

    const filteredChildPrices: Child_Price[] = childPrices.get.filter(price => {
        const tourRoom = tourRooms.find(tr => tr.id === price.tour_room_id)
        return tourRoom?.tour_id === tour.id && price.transport_type === transportFilter
    })

    const handlePriceChange = <T extends keyof Price>(id: string, field: T, value: Price[T]) => {
        prices.set(prices.get.map((price) =>
            price.id == id ? { ...price, [field]: value } : price
        ))
    }

    return (
        <div className='space-y-7'>
            <div className='flex flex-wrap justify-center gap-2.5 mt-1'>
                {availableTransport.map((transport, i) => {
                    const transportOption = transportOptions.find(t => t.key == transport)
                    return (
                        <FilterButton
                            key={i}
                            label={transportOption!.label}
                            icon={React.createElement(transportOption!.icon)}
                            selected={transportFilter == transport}
                            onClick={() => setTransportFilter(transport)}
                        />
                    )
                })}
            </div>
            {/* Desktop Table View */}
            <div key={transportFilter} className='hidden xl:block w-full rounded border animate-fadeIn'>
                <table>
                    <thead className='bg-secondary shadow rounded-t'>
                        <tr>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide rounded-tl'>SOBA</th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>FIKSNA CENA</th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>VREDNOST</th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>CENA PO OSOBI</th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>
                                CENA ZA POMOĆNI LEŽAJ
                                <span className='relative pl-2'>
                                    <TooltipLabel label='Da li postoji posebna cena za odraslu osobu na pomoćnom ležaju.' />
                                </span>
                            </th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>VREDNOST</th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>
                                CENA ZA JEDNU OSOBU
                                <span className='relative pl-2'>
                                    <TooltipLabel label='Da li je soba dostupna jednoj osobi uz posebnu cenu.' />
                                </span>
                            </th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide'>VREDNOST</th>
                            <th className='px-2 py-2 sm:py-3 text-xs font-medium text-faint tracking-wide rounded-tr'>CENA ZA DECU</th>
                        </tr>
                    </thead>
                    <tbody className='divide-y'>
                        {filteredPrices.map((price, i) => {
                            const tourRoomIndex = tourRooms.findIndex(tourRoom => tourRoom.id == price.tour_room_id)
                            const room = rooms.find(r => r.id == tourRooms[tourRoomIndex].room_id)
                            const indexOfBooleanFields = prices.get.findIndex(p => p.id == price.id)

                            return (
                                <tr key={i} className='divide-x'>
                                    <td className='px-3 sm:px-5 py-2 sm:py-4 text-sm text-center'>
                                        {room?.name.toUpperCase()}
                                    </td>
                                    <td>
                                        <Checkbox
                                            id={'fixed-price-' + i}
                                            option={new CheckboxOption(
                                                new Variable(isFixedPrice.get[indexOfBooleanFields], (value) => isFixedPrice.set(isFixedPrice.get.map((_, index) => index == indexOfBooleanFields ? value : _)))
                                            )}
                                            className='border-none shadow-none hover:shadow-none'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.fixed_room_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'fixed_room_price', value)}
                                            disabled={!isFixedPrice.get[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.base_price}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'base_price', value)}
                                            disabled={isFixedPrice.get[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td>
                                        <Checkbox
                                            id={'sofa-adult-price-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSofaAdultPrice.get[indexOfBooleanFields], (value) => hasSofaAdultPrice.set(hasSofaAdultPrice.get.map((_, index) => index == indexOfBooleanFields ? value : _))),
                                            )}
                                            disabled={isFixedPrice.get[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.sofa_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'sofa_adult_price', value)}
                                            disabled={isFixedPrice.get[indexOfBooleanFields] || !hasSofaAdultPrice.get[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td>
                                        <Checkbox
                                            id={'single-adult-price-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSingleAdultPrice.get[indexOfBooleanFields], (value) => hasSingleAdultPrice.set(hasSingleAdultPrice.get.map((_, index) => index == indexOfBooleanFields ? value : _))),
                                            )}
                                            disabled={isFixedPrice.get[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.single_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'single_adult_price', value)}
                                            disabled={isFixedPrice.get[indexOfBooleanFields] || !hasSingleAdultPrice.get[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td className='px-3 sm:px-3 py-2 sm:py-3'>
                                        <ChildPrices
                                            allChildPrices={new Variable(filteredChildPrices, childPrices.set)}
                                            maxChildAge={property.max_child_age}
                                            tourRoomId={price.tour_room_id}
                                            transport={transportFilter as Transport}
                                            disabled={isFixedPrice.get[indexOfBooleanFields]}
                                        />
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className='xl:hidden space-y-4'>
                {filteredPrices.map((price, i) => {
                    const tourRoomIndex = tourRooms.findIndex(tourRoom => tourRoom.id == price.tour_room_id)
                    const room = rooms.find(r => r.id == tourRooms[tourRoomIndex].room_id)
                    const indexOfBooleanFields = prices.get.findIndex(p => p.id == price.id)

                    return (
                        <div key={i} className='border rounded shadow p-4 space-y-4'>
                            <div className='text-lg font-semibold text-center'>{room?.name.toUpperCase()}</div>

                            <div className='space-y-4'>
                                <Field label='Fiksna Cena'>
                                    <div className='grid grid-cols-2 items-center justify-center gap-4'>
                                        <Checkbox
                                            id={'fixed-price-mobile-' + i}
                                            option={new CheckboxOption(
                                                new Variable(isFixedPrice.get[indexOfBooleanFields], (value) => isFixedPrice.set(isFixedPrice.get.map((_, index) => index == indexOfBooleanFields ? value : _)))
                                            )}
                                        />
                                        <TextField
                                            value={price.fixed_room_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'fixed_room_price', value)}
                                            disabled={!isFixedPrice.get[indexOfBooleanFields]}
                                            className='text-center'
                                        />
                                    </div>
                                </Field>

                                <Field label='Cena Po Osobi' className='w-1/2 mx-auto text-nowrap'>
                                    <TextField
                                        value={price.base_price}
                                        label='€'
                                        type='number'
                                        onChange={(value: number) => handlePriceChange(price.id, 'base_price', value)}
                                        disabled={isFixedPrice.get[indexOfBooleanFields]}
                                        className='text-center'
                                    />
                                </Field>

                                <Field
                                    label='Cena Za Pomoćni Ležaj'
                                    tooltip='Da li postoji posebna cena za odraslu osobu na pomoćnom ležaju.'
                                >
                                    <div className='grid grid-cols-2 items-center justify-center gap-4'>
                                        <Checkbox
                                            id={'sofa-adult-price-mobile-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSofaAdultPrice.get[indexOfBooleanFields], (value) => hasSofaAdultPrice.set(hasSofaAdultPrice.get.map((_, index) => index == indexOfBooleanFields ? value : _))),
                                            )}
                                            disabled={isFixedPrice.get[indexOfBooleanFields]}
                                        />
                                        <TextField
                                            value={price.sofa_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'sofa_adult_price', value)}
                                            disabled={isFixedPrice.get[indexOfBooleanFields] || !hasSofaAdultPrice.get[indexOfBooleanFields]}
                                            className='text-center'
                                        />
                                    </div>
                                </Field>

                                <Field
                                    label='Cena Za Jednu Osobu'
                                    tooltip='Da li je soba dostupna jednoj osobi uz posebnu cenu.'
                                >
                                    <div className='grid grid-cols-2 items-center justify-center gap-4'>
                                        <Checkbox
                                            id={'single-adult-price-mobile-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSingleAdultPrice.get[indexOfBooleanFields], (value) => hasSingleAdultPrice.set(hasSingleAdultPrice.get.map((_, index) => index == indexOfBooleanFields ? value : _))),
                                            )}
                                            disabled={isFixedPrice.get[indexOfBooleanFields]}
                                        />
                                        <TextField
                                            value={price.single_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'single_adult_price', value)}
                                            disabled={isFixedPrice.get[indexOfBooleanFields] || !hasSingleAdultPrice.get[indexOfBooleanFields]}
                                            className='text-center'
                                        />
                                    </div>
                                </Field>

                                <Field label='Cena Za Decu'>
                                    <ChildPrices
                                        allChildPrices={new Variable(filteredChildPrices, childPrices.set)}
                                        maxChildAge={property.max_child_age}
                                        tourRoomId={price.tour_room_id}
                                        transport={transportFilter as Transport}
                                        disabled={isFixedPrice.get[indexOfBooleanFields]}
                                    />
                                </Field>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function ChildPrices({ allChildPrices, maxChildAge, tourRoomId, transport, disabled }: {
    allChildPrices: Variable<Child_Price[]>,
    maxChildAge: number,
    tourRoomId: string,
    transport: Transport,
    disabled: boolean
}) {
    // Sort by age_from for correct order
    const childPricesRoom: Child_Price[] = allChildPrices.get
        .filter(cp => cp.tour_room_id == tourRoomId)
        .sort((a, b) => a.age_from - b.age_from)

    // Helper to update a range and keep all ranges contiguous
    const updateRanges = (roomPrices: Child_Price[], changedIdx: number, newAgeTo: number) => {
        const updated = [...roomPrices]
        // Clamp newAgeTo
        let clampedAgeTo = Math.max(updated[changedIdx].age_from, Math.min(newAgeTo, maxChildAge - (updated.length - changedIdx - 1)))
        // Prevent overlap with previous
        if (changedIdx > 0 && clampedAgeTo <= updated[changedIdx - 1].age_to) {
            clampedAgeTo = updated[changedIdx - 1].age_to + 1
        }
        updated[changedIdx].age_to = clampedAgeTo
        // Update next ranges' age_from and age_to
        for (let i = changedIdx + 1; i < updated.length; i++) {
            updated[i].age_from = updated[i - 1].age_to + 1
            // Keep age_to >= age_from, but not above maxChildAge
            if (updated[i].age_to < updated[i].age_from) updated[i].age_to = updated[i].age_from
            if (updated[i].age_to > maxChildAge) updated[i].age_to = maxChildAge
        }
        return updated
    }

    const handleChildPriceChange = (id: string, field: keyof Child_Price, value: number) => {
        const roomPrices = childPricesRoom
        const currentIndex = roomPrices.findIndex(price => price.id == id)
        if (currentIndex == -1) return

        if (field == 'age_to') {
            const updatedRoomPrices = updateRanges(roomPrices, currentIndex, value)
            // Merge back into allChildPrices.get
            const updatedAll = allChildPrices.get.map(price => {
                const idx = roomPrices.findIndex(p => p.id == price.id)
                return idx != -1 ? updatedRoomPrices[idx] : price
            })
            allChildPrices.set(updatedAll)
            return
        }
        // For price or other fields
        allChildPrices.set(allChildPrices.get.map((price) =>
            price.id == id ? { ...price, [field]: value } : price
        ))
    }

    const addChildPrice = () => {
        const lastPrice = childPricesRoom[childPricesRoom.length - 1]
        const fromAge = lastPrice ? lastPrice.age_to + 1 : 0
        if (fromAge <= maxChildAge) {
            const newChildPrice: Child_Price = createEmptyChildPrice(tourRoomId, lastPrice?.transport_type || transport)
            newChildPrice.age_from = fromAge
            newChildPrice.age_to = fromAge // Start as a single year, user can expand
            allChildPrices.set([...allChildPrices.get, newChildPrice])
        }
    }

    const removeChildPrice = (id: string) => {
        const roomPrices = childPricesRoom
        const idx = roomPrices.findIndex(price => price.id == id)
        if (idx == -1) return
        // Remove and update next range's age_from
        const updatedRoomPrices = roomPrices.filter((p, i) => i !== idx)
        for (let i = idx; i < updatedRoomPrices.length; i++) {
            if (i == 0) updatedRoomPrices[i].age_from = 0
            else updatedRoomPrices[i].age_from = updatedRoomPrices[i - 1].age_to + 1
            if (updatedRoomPrices[i].age_to < updatedRoomPrices[i].age_from) updatedRoomPrices[i].age_to = updatedRoomPrices[i].age_from
        }
        // Merge back into allChildPrices.get
        const updatedAll = allChildPrices.get.filter(price => price.tour_room_id != tourRoomId)
            .concat(updatedRoomPrices)
        allChildPrices.set(updatedAll)
    }

    return (
        <div className='space-y-3'>
            {childPricesRoom.map((price, index) => (
                <div key={index} className='flex flex-wrap sm:flex-nowrap items-center gap-2.5'>
                    <div className='rounded w-5 text-center'>
                        {disabled ? '-' : price.age_from}
                    </div>
                    <span className='mx-1'>-</span>
                    <div className='w-24 flex items-center gap-2'>
                        <Slider
                            min={price.age_from}
                            max={maxChildAge}
                            step={1}
                            value={price.age_to}
                            onChange={(value) => handleChildPriceChange(price.id, 'age_to', value)}
                            disabled={disabled}
                        />
                    </div>
                    <div className='w-5 text-center'>{disabled ? '-' : price.age_to}</div>
                    <div className={`${disabled ? 'text-secondary' : ''}`}>god.</div>
                    <div className='flex-1 min-w-20'>
                        <TextField
                            value={price.price}
                            label='€'
                            type='number'
                            onChange={(value: number) => handleChildPriceChange(price.id, 'price', value)}
                            className='text-center'
                            disabled={disabled}
                        />
                    </div>
                    <button
                        type='button'
                        onClick={() => removeChildPrice(price.id)}
                        className={`${disabled ? 'text-secondary' : 'text-red-600 hover:text-red-500'}`}
                        disabled={disabled}
                    >
                        <ClearIcon fontSize='small' />
                    </button>
                </div>
            ))}
            {(childPricesRoom.length == 0 || childPricesRoom[childPricesRoom.length - 1].age_to < maxChildAge) &&
                <button
                    type='button'
                    onClick={addChildPrice}
                    className={`flex items-center gap-2 ${disabled ? 'text-secondary' : 'text-primary hover:text-highlight'}`}
                    disabled={disabled}
                >
                    <AddIcon fontSize='small' />
                    <span>Dodaj Cenu za Decu</span>
                </button>
            }
        </div>
    )
}

function Footer({ isPending, handleSubmit, handleDelete, alert, alertMessage }: { isPending: boolean, handleSubmit: () => void, handleDelete: () => void, alert: Variable<boolean>, alertMessage: string }) {
    return (
        <div className='flex justify-between relative'>
            <div>
                <DeclineButton onClick={handleDelete} >
                    Obriši Oglas
                </DeclineButton>
            </div>
            <div>
                <ApproveButton onClick={handleSubmit} >
                    {isPending ? 'Čuvanje...' : 'Sačuvaj Izmene'}
                </ApproveButton>
            </div>
            <Alert enabled={alert.get} message={alertMessage} onClose={() => alert.set(false)} />
        </div>
    )
}

function Label({ label }: { label: string }) {
    return (
        <div className='font-medium text-center leading-none'>
            {label}
        </div>
    )
}

function SectionTitle({ title }: { title: string }) {
    return (
        <div className='text-xl font-bold text-center'>
            {title}
        </div>
    )
}

function AmenityButton({ amenity, isActive, onClick }: { amenity: Option, isActive: boolean, onClick: () => void }) {
    return (
        <button
            key={amenity.key}
            type='button'
            onClick={onClick}
            className={`px-4 py-3 rounded-full font-medium border ${isActive
                ? 'bg-primary text-white border-primary hover:bg-highlight' : 'bg-white hover:text-primary hover:border-primary'}`}
        >
            {amenity.label}
        </button>
    )
}

function Description({ content, onChange }: { content: JSONContent, onChange: (content: JSONContent) => void }) {
    return (
        <div className='rounded border shadow hover:shadow-hover hover:border-primary focus-within:border-primary transition-all duration-200'>
            <RichTextEditor
                content={content}
                onChange={onChange}
                className='p-5'
            />
        </div>
    )
}

function RemoveButton({ onClick }: { onClick: () => void }) {
    return (
        <button
            type='button'
            onClick={onClick}
            className='absolute top-2.5 left-2.5 bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-full'
        >
            <ClearIcon fontSize='small' />
        </button>
    )
}

function AddButton({ onClick, className }: { onClick: () => void, className?: string }) {
    return (
        <button type='button' onClick={onClick} className={`rounded bg-secondary shadow hover:shadow-hover transition-shadow duration-200 ${className}`}>
            <AddIcon fontSize='large' />
        </button>
    )
}

function Field({ label, tooltip, children, className }: { label: string, tooltip?: string, children: React.ReactNode, className?: string }) {
    return (
        <div className={`space-y-2.5 ${className}`}>
            <div className='relative justify-self-center px-2.5'>
                <Label label={label} />
                {tooltip && <TooltipLabel label={tooltip} />}
            </div>
            {children}
        </div>
    )
}

function TooltipLabel({ label }: { label: string }) {
    const [showTooltip, setShowTooltip] = useState<boolean>(false)

    return (
        <div className='absolute -top-1 right-0 cursor-pointer' onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
            <div className='text-primary text-xs font-medium'>?</div>
            {showTooltip &&
                <Tooltip position='left' className='w-44'>
                    {label}
                </Tooltip>
            }
        </div>
    )
}
