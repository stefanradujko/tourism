'use client'

import { CheckoutData, RoomAggregate, Variable } from '@/app/lib/utils'
import { mealOptions, offerOptions, propertyAmenities, roomAmenities, transportOptions } from '@/app/lib/options'
import React, { useState } from 'react'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import Rating from '@/app/components/ui/rating'
import RichTextEditor from '@/app/components/ui/rich-text-editor'
import ImageSlider from '@/app/components/ui/image-slider'
import dayjs from 'dayjs'
import { propertyTypeOptions } from '@/app/lib/options'
import HotelIcon from '@mui/icons-material/Hotel'
import BedIcon from '@mui/icons-material/Bed'
import ChairIcon from '@mui/icons-material/Chair'
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap'
import { ImageBasics } from '@/app/lib/utils'
import { Agency, Property, Tour } from '@prisma/client'
import PriorityHighIcon from '@mui/icons-material/PriorityHigh'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import Message from '@/app/components/ui/message'
import Button from '@/app/components/ui/button'
import { JSONContent } from '@tiptap/react'
import SearchBar from '@/app/components/search-bar/search-bar'
import Tab from '@/app/components/ui/tab'
import GoogleMap from '@/app/components/ui/map'
import { InstantFilterButton } from '@/app/components/ui/filter-button'
import { useRouter } from 'next/navigation'

export default function Style({ agency, property, images, tours, rooms, numAdults, childrenArray }: { agency: Agency, property: Property, images: ImageBasics[], tours: Tour[], rooms: RoomAggregate[], numAdults: number, childrenArray: number[] }) {
    const [currentTour, setCurrentTour] = React.useState<number>(0)
    const [alert, setAlert] = React.useState<boolean>(false)
    const alertMessage = React.useRef<string>('')
    const router = useRouter()

    const handleReservation = async (room: RoomAggregate, tour: Tour) => {
        try {
            // Check for existing pending reservations
            const response = await fetch('/api/check-pending-reservations')
            const data = await response.json()
            
            if (data.hasPendingReservations) {
                setAlert(true)
                alertMessage.current = 'Možete imati samo jednu rezervaciju u statusu čekanja.'
                return
            }
            
            const checkoutData: CheckoutData = {
                agencyId: agency.id,
                agencyName: agency.name,
                accountNumber: agency.account_number,
                advancePaymentPercentage: agency.advance_payment_percentage,
                daysBeforeLastPayment: agency.days_before_last_payment,
                propertyId: property.id,
                propertyName: property.name,
                tourId: tour.id,
                tourStartDate: tour.start_date,
                tourEndDate: tour.end_date,
                roomId: room.id,
                roomName: room.name,
                transport: room.transport_type,
                totalPrice: room.total_price,
                numAdults: numAdults,
                children: childrenArray,
                contactData: {
                    email: '',
                    phone: '',
                    address: '',
                    city: '',
                    postalCode: ''
                },
                guests: Array.from({ length: numAdults + childrenArray.length }, () => ({
                    firstName: '',
                    lastName: '',
                    birthDate: null,
                    nationality: ''
                }))
            }

            sessionStorage.setItem('checkoutData', JSON.stringify(checkoutData))
            router.push('/pages/payment/preface')
        } catch (error) {
            console.error('Error checking reservations:', error)
            setAlert(true)
            alertMessage.current = 'Greška pri proveri rezervacija. Molimo pokušajte ponovo.'
        }
    }

    return (
        <main className='space-y-10 pb-20'>
            {alert && (
                <div className='fixed top-4 right-4 z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded shadow-lg'>
                    <div className='flex items-center justify-between'>
                        <span>{alertMessage.current}</span>
                        <button 
                            onClick={() => setAlert(false)}
                            className='ml-4 text-red-500 hover:text-red-700 font-bold text-xl'
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}
            <div className='bg-white rounded-b border border-t-0 py-4 lg:pt-14 lg:pb-9 p-6 sm:px-10 space-y-14'>
                <PropertyHeader property={property} agency={agency} />
                <Images images={images} />
            </div>
            <div className='grid lg:grid-cols-2 gap-10'>
                <PropertyInfo property={property} />
                <PropertyAmenities property={property} />
            </div>
            <Description title='Opis objekta' content={property.description as JSONContent} />
            <div className='flex justify-center'>
                <SearchBar propertyPage={true} />
            </div>
            {
                rooms.length > 0 ? (
                    <div className='space-y-10'>
                        <TourTable tours={tours} rooms={rooms} currentTour={new Variable<number>(currentTour, setCurrentTour)} onReservation={handleReservation} />
                        <div className='grid lg:grid-cols-2 gap-10'>
                            <Description title='Plan putovanja' content={property.additional_info as JSONContent} />
                            <TourAmenities tour={tours[currentTour]} />
                        </div>
                        {tours[currentTour].additional_costs &&
                            <Description title='Dodatni Troškovi' content={tours[currentTour].additional_costs as JSONContent} />
                        }
                        <Description title='Polisa otkazivanja' content={agency.cancellation_policy as JSONContent} />
                    </div>
                ) : (
                    <Message message='Molimo izaberite datum i broj ljudi.' title='Ture Nisu Nađene!' type='info' />
                )
            }
        </main >
    )
}

function PropertyHeader({ property, agency }: { property: Property, agency: Agency }) {
    return (
        <div className='flex flex-col lg:flex-row lg:justify-between lg:items-center gap-8 text-center lg:text-left'>
            <div className='flex flex-col gap-4 items-center lg:items-start'>
                <h1 className='text-4xl font-bold'> {property.name} </h1>
                <Rating value={property.stars} readOnly={true} size='large' />
            </div>
            <div className='mx-auto lg:mx-0 bg-white rounded p-4 border border-border-faint bg-faint-gradient shadow-sm'>
                <img
                    className='h-12 w-auto'
                    src={agency.logo_url}
                    alt={`${property.name} logo`}
                />
            </div>
        </div>
    )
}

function SectionTitle({ title, className }: { title: string, className?: string }) {
    return (
        <h2 className={`text-2xl font-bold flex items-center gap-3 ${className}`}>
            <div className='w-1 h-8 bg-primary-gradient rounded-full'></div>
            {title}
        </h2>
    )
}

function Description({ title, content, className }: { title: string, content: JSONContent, className?: string }) {
    return (
        <section className={`bg-white border rounded sm:px-10 sm:py-9 p-6 space-y-10 ${className}`}>
            <SectionTitle title={title} />
            <RichTextEditor content={content} editable={false} />
        </section>
    )
}

function Images({ images }: { images: ImageBasics[] }) {
    return (
        <section aria-label='Slike objekta'>
            <ImageSlider images={images} />
        </section>
    )
}

function PropertyInfo({ property }: { property: Property }) {
    const propertyType = propertyTypeOptions.find(option => option.key == property.type)!

    return (
        <div className='space-y-10 bg-white border rounded sm:px-10 sm:py-9 p-6 h-fit'>
            <SectionTitle title='Informacije o objektu' />
            <div className='flex flex-col h-full gap-4'>
                <div className='flex gap-4'>
                    <InfoCard
                        label={`${property.country} · ${property.location}`}
                        icon={<TravelExploreIcon fontSize='small' />}
                    />
                    <InfoCard
                        label={`${propertyType.label}`}
                        icon={<propertyType.icon fontSize='small' />}
                    />
                </div>

                <InfoCard
                    label={`${property.address}`}
                    icon={<LocationOnIcon fontSize='small' />}
                />

                <section aria-label='Mapa objekta' className='h-64 lg:h-72 w-full rounded overflow-hidden'>
                    <GoogleMap latitude={property.map_latitude} longitude={property.map_longitude} />
                </section>
            </div>
        </div>
    )
}

function PropertyAmenities({ property }: { property: Property }) {
    const availableAmenities = propertyAmenities.filter(amenity =>
        property[amenity.key as keyof Property] == true
    )

    return (
        <div className='space-y-10 bg-white border rounded sm:px-10 sm:py-9 p-6 h-fit'>
            <SectionTitle title='Pogodnosti objekta' />
            <div className='grid grid-cols-3 gap-4 sm:gap-6'>
                {availableAmenities.map(({ key, label, icon: Icon }) => (
                    <AmenityCard key={key} label={label} icon={<Icon />} />
                ))}
            </div>
        </div>
    )
}

function TourTable({ tours, rooms, currentTour, onReservation }: { tours: Tour[], rooms: RoomAggregate[], currentTour: Variable<number>, onReservation: (room: RoomAggregate, tour: Tour) => void }) {
    const roomsForCurrentTour = rooms.filter(room => room.tour_id == tours[currentTour.get].id)
    const availableTransport: string[] = []
    if (tours[currentTour.get].transport_own && roomsForCurrentTour.some(r => r.transport_type == 'OWN')) availableTransport.push('OWN')
    if (tours[currentTour.get].transport_bus && roomsForCurrentTour.some(r => r.transport_type == 'BUS')) availableTransport.push('BUS')
    if (tours[currentTour.get].transport_plane && roomsForCurrentTour.some(r => r.transport_type == 'PLANE')) availableTransport.push('PLANE')

    const [transportFilter, setTransportFilter] = useState<string>(availableTransport[0])

    React.useEffect(() => {
        setTransportFilter(availableTransport[0])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentTour.get])

    // Ensure we have a valid transport filter before filtering rooms
    const validTransportFilter = availableTransport.includes(transportFilter) ? transportFilter : availableTransport[0]
    const filteredRooms = roomsForCurrentTour.filter(room => room.transport_type == validTransportFilter)

    return (
        <section className='space-y-10 bg-white rounded border sm:px-10 sm:py-9 p-6 overflow-hidden'>
            <SectionTitle title='Dostupne ture' />
            <TourDates tours={tours} currentTour={currentTour} />
            <TourFilters transportFilter={new Variable(validTransportFilter, setTransportFilter)} availableTransport={availableTransport} />

            <div key={currentTour.get} className='animate-fadeIn space-y-8'>
                {filteredRooms.map((room, i) => (
                    <div key={i} className='bg-white rounded px-8 py-6 border hover:shadow-hover transition-all duration-300 grid lg:grid-cols-12 gap-8 items-center'>
                        <RoomDetails room={room} />
                        <BedCards room={room} />
                        <Price
                            room={room}
                            tour={tours[currentTour.get]}
                            onReservation={onReservation}
                        />
                    </div>
                ))}
            </div>
        </section >
    )
}

function TourDates({ tours, currentTour }: { tours: Tour[], currentTour: Variable<number> }) {
    const tourDates = (tour: Tour): string => {
        return (
            dayjs(tour.start_date.getTime()).format('DD.MM.YY') + ' - ' +
            dayjs(tour.end_date.getTime()).format('DD.MM.YY')
        )
    }

    const handleTabClick = (index: number) => {
        currentTour.set(index)
    }

    return (
        <div className='flex flex-wrap justify-center gap-4'>
            {tours.map((tour, i) => (
                <div key={i} className='relative'>
                    <InstantFilterButton
                        selected={currentTour.get == i}
                        onClick={() => handleTabClick(i)}
                        className='rounded-full font-medium text-base'
                        ariaLabel={`Izaberite turu ${tourDates(tour)}`}
                        ariaPressed={currentTour.get == i}
                        paddingY='4'
                        paddingX='5'
                    >
                        {tourDates(tour)}
                    </InstantFilterButton>
                    {tour.discount && (
                        <div className={`absolute -top-3.5 -right-3.5 px-2 py-2.5 font-bold shadow rounded-full ${currentTour.get == i ? 'bg-white text-primary' : 'bg-highlight text-white'} transition-all duration-75`}>
                            -{tour.discount * 100}%
                        </div>
                    )}
                </div>
            ))}
        </div>
    )
}

function TourFilters({ transportFilter, availableTransport }: { transportFilter: Variable<string>, availableTransport: string[] }) {
    return (
        <div className='flex justify-center'>
            <div className='bg-faint-gradient rounded p-3 shadow'>
                <div className='flex flex-col sm:flex-row gap-4'>
                    {transportOptions.map((option, i) => {
                        if (!availableTransport.includes(option.key)) {
                            return null
                        }
                        return (
                            <Tab
                                key={i}
                                label={option.label}
                                icon={React.createElement(option.icon)}
                                selected={transportFilter.get == option.key}
                                onClick={() => transportFilter.set(option.key)}
                                className='!font-medium'
                            />
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

function RoomDetails({ room }: { room: RoomAggregate }) {
    return (
        <div className='lg:col-span-5 space-y-4'>
            <h3 className='text-xl font-bold'>{room.name}</h3>

            <div className='flex flex-wrap gap-3 text-sm'>
                <div className='border border-border-faint bg-faint-gradient rounded px-3 py-2 flex items-center gap-2'>
                    <ZoomOutMapIcon fontSize='small' className='text-primary' />
                    <span className='font-medium'>{room.size} m<sup>2</sup></span>
                </div>
                {roomAmenities.map(({ key, label, icon: Icon }) =>
                    room[key as keyof RoomAggregate] && (
                        <div key={key} className='border border-border-faint bg-faint-gradient rounded px-3 py-2 flex items-center gap-2'>
                            <Icon fontSize='small' className='text-icon' />
                            <span className='font-medium'>{label}</span>
                        </div>
                    )
                )}
            </div>

            {room.num_rooms < 3 && (
                <div className='px-3.5 py-2.5 rounded bg-gradient-to-br from-white to-red-50 flex items-center gap-1.5 border border-red-200 text-red-600 w-fit font-medium'>
                    <div className='rounded-full bg-red-600'>
                        <PriorityHighIcon fontSize='small' className='text-white p-1' />
                    </div>
                    <span>
                        {room.num_rooms == 1
                            ? 'Ostala je još 1 soba'
                            : `Ostale su još ${room.num_rooms} sobe`
                        }
                    </span>
                </div>
            )}
        </div>
    )
}

function BedCards({ room }: { room: RoomAggregate }) {
    const bedTypes = [
        { key: 'double_beds', label: 'Bračni kreveti', icon: BedIcon },
        { key: 'single_beds', label: 'Standardni kreveti', icon: HotelIcon },
        { key: 'sofa_beds', label: 'Pomoćni ležaji', icon: ChairIcon }
    ]
    return (
        <div className='lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 gap-3'>
            {bedTypes.map(({ key, label, icon: Icon }) => {
                return (
                    <div key={key} className='group p-3.5 flex flex-col items-center border border-border-faint bg-faint-gradient rounded text-center'>
                        <div className='flex items-center justify-center gap-1 w-12 h-12 bg-primary-gradient rounded-full mb-3 text-white font-medium'>
                            <div className='font-semibold text-[1.05rem]'>
                                {room[key as keyof RoomAggregate]}
                            </div>
                            <Icon style={{ fontSize: '1.2rem' }} />
                        </div>
                        <div className='flex-1 flex items-center'>
                            <span className='text-xs font-medium text-center tracking-wide'>
                                {label}
                            </span>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

function Price({ room, tour, onReservation }: {
    room: RoomAggregate,
    tour: Tour,
    onReservation: (room: RoomAggregate, tour: Tour) => void
}) {
    const handleReservation = () => {
        onReservation(room, tour)
    }

    return (
        <div className='lg:col-span-3 flex flex-col items-center space-y-4'>
            <div className='text-center'>
                <div className='flex items-start justify-center gap-2'>
                    <div className='flex items-center gap-1'>
                        <span className='text-3xl flex items-center gap-1'>
                            <span className='font-bold'>{Math.round(room.total_price)}</span>
                            <span className='font-semibold text-primary'>€</span>
                        </span>
                    </div>
                    {tour.discount && (
                        <span className='text-xl line-through text-faint'>
                            {Math.round(room.total_price / (1 - tour.discount!))}€
                        </span>
                    )}
                </div>
                {tour.discount && (
                    <div className='font-medium text-green-600 mt-2'>
                        Ušteda: {Math.round(room.total_price * tour.discount! / (1 - tour.discount!))}€
                    </div>
                )}
            </div>

            <Button onClick={handleReservation} className='w-full'>
                Rezerviši
            </Button>
        </div>
    )
}

function TourAmenities({ tour }: { tour: Tour }) {
    const offerOption = offerOptions.find((option) => tour.offer == option.key)!
    const mealOption = mealOptions.find((option) => tour.meal_plan == option.key)!

    const dateDiff = dayjs(tour.end_date.getTime()).diff(tour.start_date.getTime(), 'day')

    return (
        <div className='space-y-10 h-fit rounded border bg-white sm:px-10 sm:py-9 p-6'>
            <SectionTitle title='Karakteristike ture' />
            <div className='grid grid-cols-3 gap-4 sm:gap-6'>
                <AmenityCard label={offerOption.label} icon={<offerOption.icon />} />
                <AmenityCard label={mealOption.label} icon={<mealOption.icon />} />
                <AmenityCard label={dateDiff + ' dana'} icon={<span className='font-semibold text-xl'>{dateDiff}</span>} />
            </div>
        </div>
    )
}

function InfoCard({ label, icon }: { label: string, icon: React.ReactNode }) {
    return (
        <div className='group bg-faint-gradient rounded border border-border-faint px-5 py-2.5 flex gap-3 items-center cursor-default'>
            <div className='relative w-8 h-8 rounded-full bg-primary-gradient flex items-center justify-center text-white'>
                <div className='absolute inset-0 bg-white/10 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
                <div className='z-10'>
                    {icon}
                </div>
            </div>

            <div className='flex-1 flex items-center w-full'>
                <span className='font-medium text-sm leading-relaxed w-full'>
                    {label}
                </span>
            </div>
        </div>
    )
}

function AmenityCard({ label, icon }: { label: string, icon: React.ReactNode }) {
    return (
        <div className='group bg-faint-gradient rounded border border-border-faint p-5 flex flex-col items-center transition-all duration-500 hover:shadow-hover cursor-default will-change-transform hover:-translate-y-2'>
            <div className='relative w-14 h-14 rounded bg-primary-gradient flex items-center justify-center group-hover:scale-110 transition-all duration-500 text-white mb-4'>
                <div className='absolute inset-0 bg-white/10 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
                <div className='z-10 scale-95 group-hover:scale-100 transition-transform duration-300'>
                    {icon}
                </div>
            </div>

            <div className='w-8 h-0.5 bg-primary-gradient rounded-full mb-2.5 opacity-60 group-hover:opacity-100 group-hover:w-12 transition-all duration-500' />

            <div className='flex-1 flex items-center w-full'>
                <span className='text-center font-medium group-hover:text-primary transition-colors duration-300 text-sm leading-relaxed w-full'>
                    {label}
                </span>
            </div>
        </div>
    )
}