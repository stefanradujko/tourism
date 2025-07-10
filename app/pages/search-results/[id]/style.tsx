'use client'

import { PropertyAggregate, RoomAggregate, Variable, SelectOption } from '@/app/lib/utils'
import { mealOptions, offerOptions, propertyAmenities, roomAmenities, transportOptions } from '@/app/lib/options'
import React, { useState } from 'react'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import Rating from '@/app/components/ui/rating'
import RichTextEditor from '@/app/components/ui/rich-text-editor'
import ImageSlider from '@/app/components/ui/image-slider'
import Tooltip from '@/app/components/ui/tooltip'
import dayjs from 'dayjs'
import { propertyTypeOptions } from '@/app/lib/options'
import { Divider } from '@mui/material'
import BedOutlinedIcon from '@mui/icons-material/BedOutlined'
import SingleBedOutlinedIcon from '@mui/icons-material/SingleBedOutlined'
import ChairOutlinedIcon from '@mui/icons-material/ChairOutlined'
import EuroIcon from '@mui/icons-material/Euro'
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap'
import { ImageBasics } from '@/app/lib/utils'
import { Tour } from '@prisma/client'
import InfoRoundedIcon from '@mui/icons-material/InfoRounded'
import PriorityHighIcon from '@mui/icons-material/PriorityHigh'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import Message from '@/app/components/ui/message'
import Button from '@/app/components/ui/button'
import Link from 'next/link'
import Collapsable from '@/app/components/ui/collapsable'
import { JSONContent } from '@tiptap/react'
import SearchBar from '@/app/components/search-bar/search-bar'
import FilterButton from '@/app/components/ui/filter-button'
import Tab from '@/app/components/ui/tab'
import GoogleMap from '@/app/components/ui/map'
import Underline from '@/app/components/ui/underline'

export default function Style({ property, images, tours, rooms, numAdults, childrenArray }: { property: PropertyAggregate, images: ImageBasics[], tours: Tour[], rooms: RoomAggregate[], numAdults: number, childrenArray: number[] }) {
    const [currentTour, setCurrentTour] = React.useState<number>(0)

    return (
        <main className='grid gap-10 p-5 pt-3 lg:pt-12 xl:p-10 xl:pt-12 bg-white'>
            <PropertyHeader property={property} />
            <PropertyInfo property={property} images={images} />
            <PropertyAmenities property={property} />
            <Description title='Opis objekta' content={property.description} className='md:px-20 xl:px-28' />
            <Divider />
            {tours.length > 0 ?
                <div className='space-y-10'>
                    <div className='flex justify-center'>
                        <SearchBar propertyPage={true} />
                    </div>
                    <TourTable tours={tours} rooms={rooms} currentTour={new Variable<number>(currentTour, setCurrentTour)} numAdults={numAdults} childrenArray={childrenArray} />
                    <div className='flex flex-col md:px-20 xl:px-28 gap-10'>
                        <TourAmenities tour={tours[currentTour]} />
                        <Description title='Dodatne informacije' content={property.additional_info} />
                    </div>
                    <AdditonalCosts tour={tours[currentTour]} />
                </div>
                :
                <div data-nosnippet>
                    <Message message='Molimo izaberite datum i broj ljudi.' title='Ture Nisu Nađene!' icon={<InfoRoundedIcon className='text-blue-500' style={{ fontSize: '3rem' }} />} />
                </div>
            }
        </main>
    )
}

function PropertyHeader({ property }: { property: PropertyAggregate }) {
    return (
        <div className='flex justify-center sm:justify-between items-center w-full -mb-2'>
            <div className='w-20 hidden sm:block' />
            <div className='text-4xl font-bold flex flex-wrap gap-3 leading-none justify-center'>
                <div className='mt-1'>
                    <h1>{property.name}</h1>
                    <Underline />
                </div>
                <Rating value={property.stars} readOnly={true} />
            </div>
            <img
                className='h-9 w-auto hidden sm:block'
                src={'/' + property.agency_logo_url}
                alt={`${property.name} logo`}
            />
        </div>
    )
}

function Description({ title, content, className }: { title: string, content: JSONContent, className?: string }) {
    return (
        <section className={className}>
            <h2 className='sr-only'>{title}</h2>
            <RichTextEditor content={content} editable={false} />
        </section>
    )
}

function PropertyInfo({ property, images }: { property: PropertyAggregate, images: ImageBasics[] }) {
    const propertyType = propertyTypeOptions.find(option => option.key == property.type)!
    return (
        <div className='grid md:grid-cols-3 gap-5'>
            <div className='flex flex-col h-full gap-3'>
                <div className='flex justify-between items-center sm:hidden'>
                    <img
                        className='h-9 w-auto'
                        src={'/' + property.agency_logo_url}
                        alt={`${property.name} logo`}
                    />
                </div>
                <div className='flex justify-between items-center'>
                    <div className='flex gap-1 items-center font-medium text-white bg-primary rounded-full px-3 py-2'>
                        <TravelExploreIcon fontSize='small' className='pb-0.5' />
                        <span>{property.country} · {property.location}</span>
                    </div>
                    <span className='px-3 py-2 font-medium text-white bg-primary rounded-full flex items-center gap-1'>
                        <propertyType.icon fontSize='small' className='pb-0.5' />
                        {propertyType.label}
                    </span>
                </div>
                <div className='flex gap-1 items-center bg-secondary rounded p-3'>
                    <LocationOnIcon fontSize='small' className='text-primary pb-0.5' />
                    <span aria-label='Adresa objekta'>
                        {property.address}
                    </span>
                </div>
                <Map property={property} />
            </div>
            <section className='md:col-span-2' aria-label='Slike objekta'>
                <ImageSlider images={images} />
            </section>
        </div>
    )
}

function Map({ property }: { property: PropertyAggregate }) {
    return (
        <section aria-label='Mapa objekta' className='h-full w-full flex-1 min-h-56'>
            <GoogleMap latitude={property.map_latitude} longitude={property.map_longitude} />
        </section>
    )
}

function PropertyAmenities({ property }: { property: PropertyAggregate }) {
    const availableAmenities = propertyAmenities.filter(amenity =>
        property[amenity.key as keyof PropertyAggregate] == true
    )
    return (
        <div className='flex flex-wrap gap-3 justify-center md:px-20 xl:px-28'>
            <h2 className='sr-only'>Pogodnosti objekta</h2>
            {availableAmenities.map(({ key, label, icon: Icon }) =>
                property[key as keyof PropertyAggregate] && (
                    <div key={key} className='flex items-center gap-2 p-3 rounded shadow'>
                        <Icon fontSize='small' className='text-primary' />
                        <span>{label}</span>
                    </div>
                )
            )}
        </div>
    )
}

function TourTable({ tours, rooms, currentTour, numAdults, childrenArray }: { tours: Tour[], rooms: RoomAggregate[], currentTour: Variable<number>, numAdults: number, childrenArray: number[] }) {
    const roomsForCurrentTour = rooms.filter(room => room.tour_id === tours[currentTour.get].id)
    const availableTransport: string[] = []
    if (tours[currentTour.get].transport_own && roomsForCurrentTour.some(r => r.transport_type == 'OWN')) availableTransport.push('OWN')
    if (tours[currentTour.get].transport_bus && roomsForCurrentTour.some(r => r.transport_type == 'BUS')) availableTransport.push('BUS')
    if (tours[currentTour.get].transport_plane && roomsForCurrentTour.some(r => r.transport_type == 'PLANE')) availableTransport.push('PLANE')

    const [transportFilter, setTransportFilter] = useState<string>(availableTransport[0])

    React.useEffect(() => {
        setTransportFilter(availableTransport[0])
    }, [currentTour.get])

    const filteredRooms = roomsForCurrentTour.filter(room => room.transport_type == transportFilter)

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
        <section>
            <h2 className='sr-only'>Dostupne ture</h2>
            <div className='flex flex-wrap justify-center gap-3 mb-10'>
                {tours.map((tour, i) => (
                    <div key={i} className='relative'>
                        <FilterButton
                            label={tourDates(tour)}
                            selected={currentTour.get == i}
                            onClick={() => handleTabClick(i)}
                            className='py-4 px-4'
                            ariaLabel={`Izaberite turu ${tourDates(tour)}`}
                            ariaPressed={currentTour.get == i}
                        />
                        {tour.discount && <div className={`absolute -top-4 -right-3 p-1.5 text-sm font-semibold shadow rounded-full ${currentTour.get == i ? 'bg-white text-primary scale-105' : 'bg-primary text-white'} transition-all duration-200 ease-linear`}>
                            {tour.discount * 100}%
                        </div>}
                    </div>
                ))}
            </div>

            <div className='flex flex-col sm:flex-row gap-2 mx-auto mb-10 bg-secondary rounded p-2 w-fit shadow'>
                {transportOptions.map((option, i) => {
                    if (!availableTransport.includes(option.key)) {
                        return null
                    }
                    return (
                        <Tab
                            key={i}
                            label={option.label}
                            icon={React.createElement(option.icon)}
                            selected={transportFilter == option.key}
                            onClick={() => setTransportFilter(option.key)}
                        />
                    )
                })}
            </div>

            <div className='overflow-hidden pb-1 px-1'>
                <div key={currentTour.get} className='animate-slide-right border rounded p-4 space-y-4 shadow' aria-label={`Sobe i cene za turu ${tourDates(tours[currentTour.get])}`}>
                    {filteredRooms.map((room, i) => {
                        return (
                            <div key={i} className='flex flex-col md:flex-row justify-between gap-4 lg:gap-10 border-b pb-4 last:border-b-0 last:pb-0'>
                                <div className='space-y-2.5 flex-1'>
                                    <span className='text-lg text-primary font-medium leading-none'> {room.name}</span>
                                    <div className='ml-6 flex flex-wrap min-w-40 gap-3 text-sm pt-0.5'>
                                        {room.size && <div className='flex items-center gap-1'>
                                            <ZoomOutMapIcon fontSize='small' />
                                            <div>
                                                <span style={{ fontSize: '1.1rem' }}> {room.size} </span>
                                                m<sup>2</sup>
                                            </div>
                                        </div>}
                                        {roomAmenities.map(({ key, label, icon: Icon }) =>
                                            room[key as keyof RoomAggregate] && (
                                                <div key={key} className='flex items-center gap-1'><Icon fontSize='small' />{label}</div>
                                            )
                                        )}
                                    </div>
                                    {room.num_rooms < 3 && (
                                        <div className='ml-6 flex items-end gap-1 font-medium text-red-600'>
                                            <PriorityHighIcon fontSize='small' className='-mx-1' />
                                            <span>
                                                {room.num_rooms == 1
                                                    ? 'Ostala je još 1 soba'
                                                    : `Ostale su još ${room.num_rooms} sobe`
                                                }
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div className='flex flex-wrap gap-1 md:gap-4 items-center justify-center'>
                                    <div className='bg-secondary p-3 rounded flex flex-col items-center gap-0.5 shadow-sm'>
                                        <div className='font-medium'>
                                            {room.double_beds} x <BedOutlinedIcon className='text-primary' />
                                        </div>
                                        <span className='text-xs text-center md:text-nowrap'>Bračni kreveti</span>
                                    </div>
                                    <div className='bg-secondary p-3 rounded flex flex-col items-center gap-0.5 shadow-sm'>
                                        <div className='font-medium'>
                                            {room.single_beds} x <SingleBedOutlinedIcon className='text-primary' />
                                        </div>
                                        <span className='text-xs text-center md:text-nowrap'>Standardni kreveti</span>
                                    </div>
                                    <div className='bg-secondary p-3 rounded flex flex-col items-center gap-0.5 shadow-sm'>
                                        <div className='font-medium'>
                                            {room.sofa_beds} x <ChairOutlinedIcon className='text-primary' />
                                        </div>
                                        <span className='text-xs text-center md:text-nowrap'>Pomoćni ležaji</span>
                                    </div>
                                </div>
                                <div className='flex gap-4 justify-between md:w-[200px] items-center'>
                                    <div className='flex justify-center gap-1 font-medium text-xl items-center'>
                                        <div className='mt-1'>{Number(room.total_price)}</div>
                                        <div className='grid'>
                                            {tours[currentTour.get].discount && (
                                                <sup className='line-through text-faint'>
                                                    {Math.round(Number(room.total_price) / (1 - tours[currentTour.get].discount!))}€
                                                </sup>
                                            )}
                                            <EuroIcon fontSize='small' className='text-primary' />
                                        </div>
                                    </div>
                                    <Link href={`/pages/payment/preface?propertyId=${tours[currentTour.get].property_id}&tourId=${tours[currentTour.get].id}&roomId=${room.id}&numAdults=${numAdults}&children=${childrenArray.join(',')}`}>
                                        <Button>
                                            Rezerviši
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}

function TourAmenities({ tour }: { tour: Tour }) {
    const [activeTooltip, setActiveTooltip] = useState<string | undefined>(undefined)
    const activeTooltipVariable = new Variable<string | undefined>(activeTooltip, setActiveTooltip)

    const offerOption = offerOptions.find((option) => tour.offer == option.key)!
    const mealOption = mealOptions.find((option) => tour.meal_plan == option.key)!

    const offer: SelectOption = { value: offerOption.key, label: offerOption.label, icon: <offerOption.icon /> }
    const meal: SelectOption = { value: mealOption.key, label: mealOption.label, icon: <mealOption.icon /> }
    const dateDiff = dayjs(tour.end_date.getTime()).diff(tour.start_date.getTime(), 'day')
    const numDays: SelectOption = { value: 'numDays', icon: <span className='font-bold'>{dateDiff}</span>, label: dateDiff + ' dana' }

    return (
        <div className='flex justify-evenly items-center gap-4'>
            <h3 className='sr-only'>Karakteristike ture</h3>
            <TourIcon option={offer} activeTooltip={activeTooltipVariable} />
            <TourIcon option={meal} activeTooltip={activeTooltipVariable} />
            <TourIcon option={numDays} activeTooltip={activeTooltipVariable} />
        </div>
    )
}

function TourIcon({ option, activeTooltip }: { option: SelectOption, activeTooltip: Variable<string | undefined> }) {
    return (
        <div
            className='relative'
            onMouseEnter={() => activeTooltip.set(option.value)}
            onMouseLeave={() => activeTooltip.set(undefined)}
        >
            <span className='w-12 h-12 flex items-center justify-center text-white bg-primary-gradient rounded shadow cursor-default'>
                {option.icon}
            </span>
            {activeTooltip.get == option.value && <Tooltip className='text-nowrap'> {option.label} </Tooltip>}
        </div>
    )
}

function AdditonalCosts({ tour }: { tour: Tour }) {
    return (
        tour.additional_costs &&
        <div className='md:px-20 xl:px-28'>
            <Collapsable title='Dodatni Troškovi' open={false}>
                <Description title='Dodatni Troškovi' content={tour.additional_costs as unknown as JSONContent} className='pb-7 pt-8 px-10' />
            </Collapsable>
        </div>
    )
}