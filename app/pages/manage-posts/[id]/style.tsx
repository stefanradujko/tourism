'use client'

import Button from '@/app/components/ui/button'
import Select from '@/app/components/ui/select'
import { Variable } from '@/app/lib/utils'
import { useState } from 'react'
import { upsert } from '@/app/api/actions/upsert'
import ClearIcon from '@mui/icons-material/Clear'
import { useRouter } from 'next/navigation'
import RichTextEditor from '@/app/components/ui/rich-text-editor'
import DatePicker from '@/app/components/ui/date-picker'
import TextField from '@/app/components/ui/text-field'
import Rating from '@/app/components/ui/rating'
import { mealOptions, offerOptions, propertyAmenities, propertyTypeOptions, roomAmenities, transportOptions, Option } from '@/app/lib/options'
import { JSONContent } from '@tiptap/react'
import NextImage from 'next/image'
import dayjs, { Dayjs } from 'dayjs'
import { Property, Room_Type, Tour, Image, PropertyType } from '@prisma/client'
import Collapsable from '@/app/components/ui/collapsable'
import AddIcon from '@mui/icons-material/Add'
import DeclineButton from '@/app/components/ui/decline-button'
import ApproveButton from '@/app/components/ui/approve-button'

export default function Style({ paramProperty, paramImages, paramTours, paramRooms }: { paramProperty: Property, paramImages: Image[], paramTours: Tour[], paramRooms: Room_Type[] }) {
    const [property, setProperty] = useState<Property>(paramProperty)
    const [images, setImages] = useState<Image[]>(paramImages)
    const [tours, setTours] = useState<Tour[]>(paramTours)
    const [rooms, setRooms] = useState<Room_Type[]>(paramRooms)
    const [pending, setPending] = useState<boolean>(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const router = useRouter()

    async function handleSubmit(): Promise<void> {
        setPending(true)
        await upsert({ property, rooms, tours, images })
        setPending(false)
    }

    const handleDelete = () => {
        if (property.id != '') {
            //delete property
        }
        setShowDeleteDialog(false);
        router.push('/pages/dashboard');
    }

    return (
        <div className='p-5 sm:p-8 sm:pt-12'>
            <form className='space-y-5'>
                <PropertySection property={new Variable(property, setProperty)} />
                <Images images={new Variable(images, setImages)} />
                <Rooms rooms={new Variable(rooms, setRooms)} />
                <Tours tours={new Variable(tours, setTours)} />
                <Footer isPending={pending} handleSubmit={handleSubmit} handleDelete={() => setShowDeleteDialog(true)} />
            </form >
            {showDeleteDialog && <ConfirmationDialog
                isOpen={showDeleteDialog}
                onClose={() => setShowDeleteDialog(false)}
                onConfirm={handleDelete}
                title='Brisanje objekta'
                message='Da li ste sigurni da želite da obrišete ovaj oglas? Ova akcija je nepovratna.'
            />}
        </div >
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
                        <div key={item.key} className='space-y-2.5'>
                            <Label label={item.label} />
                            <TextField
                                value={String(property.get[item.key as keyof Property])}
                                onChange={(value: string) => handlePropertyChange(item.key as keyof Property, value)}
                                className='py-3.5 text-center'
                            />
                        </div>
                    ))}
                    <div className='space-y-2.5'>
                        <Label label='Tip Objekta' />
                        <Select
                            options={propertyTypeOptions.map(option => ({ label: option.label, value: option.key }))}
                            selectedOption={new Variable(String(property.get.type), (value) => handlePropertyChange('type', value as PropertyType))}
                        />
                    </div>
                    <div className='space-y-2.5'>
                        <Label label='Broj Zvezdica' />
                        <Rating
                            value={property.get.stars}
                            onChange={(value) => { if (value != null) handlePropertyChange('stars', value) }}
                            className='justify-center'
                        />
                    </div>
                    <div className='space-y-2.5'>
                        <Label label='Benefiti Objekta' />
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
                    </div>
                </div>
                <div className='space-y-5 sm:col-span-2 lg:col-span-3'>
                    <div className='space-y-2.5'>
                        <Label label='Opis Objekta' />
                        <Description content={property.get.description as JSONContent} onChange={(content) => handlePropertyChange('description', content)} />
                    </div>
                    <div className='space-y-2.5'>
                        <Label label='Dodatne Informacije' />
                        <Description content={property.get.additional_info as JSONContent} onChange={(content) => handlePropertyChange('additional_info', content)} />
                    </div>
                </div>
            </div>
        </Collapsable>
    )
}

function Images({ images }: { images: Variable<Image[]> }) {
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
                    const newImage: Image = {
                        id: crypto.randomUUID(),
                        image_url: e.target?.result as string,
                        property_id: ''
                    }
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
                    isOpen={imageToDelete != undefined}
                    onClose={() => setImageToDelete(undefined)}
                    onConfirm={() => handleDeleteImage(imageToDelete)}
                    title='Brisanje Slike'
                    message='Da li ste sigurni da želite da obrišete ovu sliku?'
                />}
            </div>
        </Collapsable>
    )
}

function Rooms({ rooms }: { rooms: Variable<Room_Type[]> }) {
    const [roomToDelete, setRoomToDelete] = useState<string | undefined>(undefined)

    const textFields = [
        { key: 'size', label: 'Veličina (m²)' },
        { key: 'numDoubleBeds', label: 'Br. Bračnih Kreveta' },
        { key: 'numSingleBeds', label: 'Br. Standardnih Kreveta' },
        { key: 'numSofaBeds', label: 'Br. Pomoćnih Ležaja' }
    ]
    const handleDeleteRoom = (roomId: string) => {
        console.log(rooms)
        console.log(roomId)
        rooms.set(rooms.get.filter(room => room.id != roomId))
    }

    const handleRoomChange = <T extends keyof Room_Type>(roomId: string, field: T, value: Room_Type[T]) => {
        rooms.set(rooms.get.map(room => room.id == roomId ? { ...room, [field]: value } : room))
    }

    const handleAddRoom = () => {
        const newRoom: Room_Type = {
            id: crypto.randomUUID(),
            name: '',
            size: 0,
            double_beds: 0,
            single_beds: 0,
            sofa_beds: 0,
            capacity: 0,
            min_adults: 0,
            max_adults: 0,
            max_children: 0,
            additional_baby: false,
            balcony: false,
            air_condition: false,
            fridge: false,
            kitchen: false,
            private_bathroom: false,
            tv: false,
            property_id: '',
        }
        rooms.set([...rooms.get, newRoom])
    }

    return (
        <Collapsable title='Sobe'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-5 p-5'>
                {rooms.get.map((room, i) => (
                    <div key={i} className='relative border rounded p-4 shadow hover:shadow-hover transition-shadow duration-200'>
                        <SectionTitle title='Soba' />
                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5'>
                            <div className='space-y-5'>
                                <div className='space-y-2.5'>
                                    <Label label='Ime sobe' />
                                    <TextField
                                        value={room.name}
                                        onChange={(value: string) => handleRoomChange(room.id, 'name', value)}
                                        className='py-3.5 text-center'
                                    />
                                </div>

                                {textFields.map((item) => (
                                    <div key={item.key} className='space-y-2.5'>
                                        <Label label={item.label} />
                                        <TextField
                                            type='number'
                                            value={Number(room[item.key as keyof Room_Type])}
                                            onChange={(value: number) => handleRoomChange(room.id, item.key as keyof Room_Type, value)}
                                            className='py-3.5 text-center'
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className='space-y-2.5'>
                                <Label label='Benefiti Sobe' />
                                <div className='grid gap-4'>
                                    {roomAmenities.map((amenity) => (
                                        <AmenityButton
                                            key={amenity.key}
                                            amenity={amenity}
                                            isActive={room[amenity.key as keyof Room_Type] == true}
                                            onClick={() => handleRoomChange(room.id, amenity.key as keyof Room_Type, !room[amenity.key as keyof Room_Type])}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <RemoveButton onClick={() => setRoomToDelete(room.id)} />
                    </div>
                ))}
                <AddButton onClick={handleAddRoom} className='min-h-[545px]' />
                {roomToDelete && <ConfirmationDialog
                    isOpen={roomToDelete != undefined}
                    onClose={() => setRoomToDelete(undefined)}
                    onConfirm={() => handleDeleteRoom(roomToDelete)}
                    title='Brisanje Sobe'
                    message='Da li ste sigurni da želite da obrišete ovu sobu?'
                />}
            </div>
        </Collapsable>
    )
}

function Tours({ tours }: { tours: Variable<Tour[]> }) {
    const [tourToDelete, setTourToDelete] = useState<string | undefined>(undefined)

    const selectFields = [
        { key: 'transport', label: 'Transport', options: transportOptions },
        { key: 'mealPlan', label: 'Plan hranjenja', options: mealOptions },
        { key: 'offer', label: 'Ponuda', options: offerOptions },
    ]

    const handleTourChange = <T extends keyof Tour>(index: number, field: T, value: Tour[T]) => {
        tours.set(tours.get.map((tour, i) =>
            i == index ? { ...tour, [field]: value } : tour
        ))
    }

    const handleAddTour = () => {
        const newTour: Tour = {
            id: crypto.randomUUID(),
            start_date: new Date(),
            meal_plan: 'BREAKFAST',
            offer: 'STANDARD',
            discount: null,
            property_id: '',
            additional_costs: null,
            transport_bus: true,
            transport_plane: false,
            transport_own: true,
            end_date: new Date()
        }
        tours.set([...tours.get, newTour])
    }

    const handleDeleteTour = (tourId: string) => {
        tours.set(tours.get.filter(t => t.id != tourId));
    }

    return (
        <Collapsable title='Ture'>
            <div className='grid gap-5 p-5'>
                {tours.get.map((tour, index) => (
                    <div key={index} className='relative border rounded p-4 shadow hover:shadow-hover transition-shadow duration-200'>
                        <SectionTitle title='Tura' />
                        <div className='grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-5 mt-5'>
                            <div className='space-y-5'>
                                <div className='space-y-2.5'>
                                    <Label label='Početni datum' />
                                    <div className='rounded border shadow hover:shadow-hover hover:border-primary focus-within:border-primary transition-all duration-200'>
                                        <DatePicker
                                            date={new Variable<Dayjs | null>(dayjs(tour.start_date), (value) => handleTourChange(index, 'start_date', value?.toDate() || new Date()))}
                                            centered={true}
                                            paddingY='2'
                                        />
                                    </div>
                                </div>

                                <div className='space-y-2.5'>
                                    <Label label='Krajnji datum' />
                                    <div className='rounded border shadow hover:shadow-hover hover:border-primary focus-within:border-primary transition-all duration-200'>
                                        <DatePicker
                                            date={new Variable<Dayjs | null>(dayjs(tour.end_date), (value) => handleTourChange(index, 'end_date', value?.toDate() || new Date()))}
                                            centered={true}
                                            paddingY='2'
                                        />
                                    </div>
                                </div>

                                {selectFields.map((item) => (
                                    <div key={item.key} className='space-y-2.5'>
                                        <Label label={item.label} />
                                        <Select
                                            options={item.options.map(option => ({ label: option.label, value: option.key }))}
                                            selectedOption={new Variable(String(tour[item.key as keyof Tour]), (value) => handleTourChange(index, item.key as keyof Tour, value))} />
                                    </div>
                                ))}

                                {(tour.offer == 'FIRST_MINUTE' || tour.offer == 'LAST_MINUTE') && (
                                    <div className='space-y-2.5'>
                                        <Label label='Popust (%)' />
                                        <TextField
                                            value={tour.discount ? tour.discount * 100 : 0}
                                            type='number'
                                            onChange={(value: number) => handleTourChange(index, 'discount', value / 100)}
                                            className='py-3.5 text-center'
                                        />
                                    </div>
                                )}
                            </div>
                            <div className='space-y-2.5 sm:col-span-2 lg:col-span-3'>
                                <Label label='Dodatni troškovi' />
                                <Description content={tour.additional_costs as JSONContent} onChange={(content) => handleTourChange(index, 'additional_costs', content)} />
                            </div>
                        </div>
                        <RemoveButton onClick={() => setTourToDelete(tour.id)} />
                    </div>
                ))}
                <AddButton onClick={handleAddTour} className='min-h-[545px]' />
                {tourToDelete && <ConfirmationDialog
                    isOpen={tourToDelete != undefined}
                    onClose={() => setTourToDelete(undefined)}
                    onConfirm={() => handleDeleteTour(tourToDelete)}
                    title='Brisanje Ture'
                    message='Da li ste sigurni da želite da obrišete ovu turu?'
                />}
            </div>
        </Collapsable>
    )
}

function Footer({ isPending, handleSubmit, handleDelete }: { isPending: boolean, handleSubmit: () => void, handleDelete: () => void }) {
    return (
        <div className='flex justify-between'>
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
        </div>
    )
}

function ConfirmationDialog({ isOpen, onClose, onConfirm, title, message }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, title: string, message: string }) {
    return (
        isOpen && <div className='fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50'>
            <div className='bg-white border shadow rounded max-w-md p-5 space-y-5'>
                <div className='text-xl font-semibold text-center leading-none'>{title}</div>
                <div>{message}</div>
                <div className='flex justify-between gap-4'>
                    <div>
                        <Button onClick={onClose} className='bg-gray-600 hover:bg-gray-500'>
                            Otkaži
                        </Button>
                    </div>
                    <div>
                        <Button onClick={() => { onConfirm(); onClose() }} className='bg-red-600 hover:bg-red-500' >
                            Obriši
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Label({ label }: { label: string }) {
    return (
        <div className='text-lg font-medium text-center leading-none'>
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
