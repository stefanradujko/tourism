'use client'

import React, { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import NextImage from 'next/image';
import { AgencyBasics, CheckboxOption, Filters as SearchFilters, SelectOption, Variable } from '../../lib/utils';
import ApartmentIcon from '@mui/icons-material/Apartment';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';
import FilterListIcon from '@mui/icons-material/FilterList';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PaymentIcon from '@mui/icons-material/Payment';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import TuneIcon from '@mui/icons-material/Tune';
import Select from '../ui/select';
import TextField from '../ui/text-field';
import Slider from '../ui/slider';
import Rating from '../ui/rating';
import Button from '../ui/button';
import Checkbox from '../ui/checkbox';

export default function Filters() {
    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()

    const [filterParams, setFilterParams] = React.useState<SearchFilters>({
        numStars: params.get('stars') || '1',
        priceFrom: params.get('priceFrom') || '0',
        priceTo: params.get('priceTo') || '4000',
        numDays: params.get('numDays') || 'Sve',
        agency: params.get('agency') || 'Sve',
        appartment: params.get('appartment') || 'true',
        hotel: params.get('hotel') || 'true',
        organizedTransport: params.get('organizedTransport') || 'true',
        ownTransport: params.get('ownTransport') || 'true',
        sortBy: params.get('sortBy') || 'date'
    })
    const filters: Variable<SearchFilters> = new Variable(filterParams, setFilterParams)

    const handleSubmit = (): void => {
        params.set('stars', filters.get.numStars)
        params.set('priceFrom', filters.get.priceFrom)
        params.set('priceTo', filters.get.priceTo)
        params.set('numDays', filters.get.numDays)
        params.set('agency', filters.get.agency)
        params.set('appartment', filters.get.appartment)
        params.set('hotel', filters.get.hotel)
        params.set('organizedTransport', filters.get.organizedTransport)
        params.set('ownTransport', filters.get.ownTransport)
        params.set('sortBy', filters.get.sortBy)

        replace(`${pathname}?${params.toString()}`)
    }

    const [showFilter, setShowFilter] = React.useState<boolean>(true)
    useEffect(() => {
        if (window.innerWidth < 640) {
            setShowFilter(false)
        }
    }, [])

    return (
        <div className='relative z-40'>
            <div className='sm:hidden fixed bottom-0 left-0 right-0 bg-white w-screen p-3 border-t'>
                <Button className='w-full' onClick={() => setShowFilter(!showFilter)} >
                    <TuneIcon />
                </Button>
            </div>
            {showFilter &&
                <div className='max-w-[95%] fixed sm:static inset-3 bottom-20 border grid justify-center bg-white rounded shadow overflow-auto gap-4 p-4'>
                    <div className='text-center font-bold text-xl border-b border-primary pb-3'>
                        <FilterListIcon className='text-primary mb-1 mr-1' />
                        Filteri
                    </div>

                    <Label>Poređaj po</Label>
                    <SortingFilter filters={filters} />
                    <Label>Cena</Label>
                    <PriceFilter filters={filters} />
                    <Label>Dužina putovanja</Label>
                    <NumDaysFilter filters={filters} />
                    <Label>Agencija</Label>
                    <AgencyFilter filters={filters} />
                    <Label>Prevoz</Label>
                    <TransportFilter filters={filters} />
                    <Label>Smeštaj</Label>
                    <PropertyTypeFilter filters={filters} />
                    <Label>Zvezdice smeštaja</Label>
                    <StarsFilter filters={filters} />

                    <Button onClick={handleSubmit}>
                        <FilterListIcon fontSize='small' className='mb-1 mr-1' />
                        Primeni Filtere
                    </Button>
                </div>
            }
        </div>
    )
}

function Label({ children }: { children: React.ReactNode }) {
    return <div className='text-center font-semibold'>{children}</div>
}

function NumDaysFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const [options, setOptions] = React.useState<SelectOption[]>([new SelectOption('Sve', 'Sve')])
    useEffect(() => {
        const fetchNumDays = async () => {
            const response = await fetch('/api/num-days')
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            const numDays: string[] = await response.json()
            setOptions([...options, ...numDays.map((option) => new SelectOption(option, option))])
        }
        fetchNumDays()
    }, [])

    return (<Select options={options} selectedOption={new Variable(filters.get.numDays, (value: string) => filters.set({ ...filters.get, numDays: value }))} selectedIcon={<CalendarMonthIcon />} />)
}

function AgencyFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const [options, setOptions] = React.useState<SelectOption[]>([new SelectOption('Sve', 'Sve')])
    useEffect(() => {
        const fetchAgencyLogos = async () => {
            const response = await fetch('/api/agencies')
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            const agencies: AgencyBasics[] = await response.json()
            setOptions([...options, ...agencies.map((agency) => new SelectOption(agency.name, agency.name, <NextImage src={'/' + agency.logoUrl} alt={agency.name} className='h-6' width={40} height={25} />))])
        }
        fetchAgencyLogos()
    }, [])

    return (<Select options={options} selectedOption={new Variable(filters.get.agency, (value: string) => filters.set({ ...filters.get, agency: value }))} />)
}

function SortingFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const options: SelectOption[] = [
        {
            value: 'date',
            label: 'Datumu',
            icon: <EventAvailableIcon />
        },
        {
            value: 'price',
            label: 'Ceni',
            icon: <PaymentIcon />
        },
        {
            value: 'numStars',
            label: 'Broju zvezdica',
            icon: <StarHalfIcon />
        },
    ]
    return (<Select options={options} selectedOption={new Variable(filters.get.sortBy, (value: string) => filters.set({ ...filters.get, sortBy: value }))} />)
}

function TransportFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const transportationOptions: CheckboxOption[] = [
        {
            label: 'Organizovan',
            value: new Variable(filters.get.organizedTransport == 'true', (value: boolean) => filters.set({ ...filters.get, organizedTransport: String(value) })),
            icon: <DirectionsBusIcon />
        },
        {
            label: 'Sopstven',
            value: new Variable(filters.get.ownTransport == 'true', (value: boolean) => filters.set({ ...filters.get, ownTransport: String(value) })),
            icon: <DirectionsCarIcon />
        },
    ]

    return (
        <div className='w-full space-y-2.5'>
            <Checkbox option={transportationOptions[0]} />
            <Checkbox option={transportationOptions[1]} />
        </div>
    )
}

function PropertyTypeFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const propertyTypeOptions: CheckboxOption[] = [
        {
            label: 'Apartman',
            value: new Variable(filters.get.appartment == 'true', (value: boolean) => filters.set({ ...filters.get, appartment: String(value) })),
            icon: <HolidayVillageIcon />
        },
        {
            label: 'Hotel',
            value: new Variable(filters.get.hotel == 'true', (value: boolean) => filters.set({ ...filters.get, hotel: String(value) })),
            icon: <ApartmentIcon />
        },
    ]

    return (
        <div className='w-full space-y-2.5'>
            <Checkbox option={propertyTypeOptions[0]} />
            <Checkbox option={propertyTypeOptions[1]} />
        </div>
    )
}

function StarsFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const handleSubmit = (stars: number | null): void => {
        filters.set({ ...filters.get, numStars: stars?.toString() || '1' })
    }

    return (
        <Rating
            value={parseInt(filters.get.numStars)}
            onChange={(value) => handleSubmit(value)}
            className='-mt-1.5'
        />
    )
}

function PriceFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const [isError, setIsError] = React.useState<boolean>(false)
    const [textField, setTextField] = React.useState<string[]>([filters.get.priceFrom, filters.get.priceTo])

    const minPrice: number = 0
    const maxPrice: number = 4000

    const setPriceText = (from: string, to: string): void => {
        setTextField([from, to])
        const isValidNumber = (str: string) => /^\d+$/.test(str);

        if (isValidNumber(from) && isValidNumber(to) && parseInt(from) <= parseInt(to) && parseInt(from) >= minPrice && parseInt(to) <= maxPrice) {
            filters.set({ ...filters.get, priceFrom: from, priceTo: to })
            setIsError(false)
        } else {
            setIsError(true)
        }
    }

    const setPriceSlider = (from: string, to: string): void => {
        if (parseInt(from) <= parseInt(to)) {
            filters.set({ ...filters.get, priceFrom: from, priceTo: to })
            setTextField([from, to])
            setIsError(false)
        }
    }

    return (
        <div className='space-y-2.5'>
            <div className='flex justify-center items-center gap-2'>
                <TextField onChange={(value) => setPriceText(value, textField[1])} value={textField[0]} label='€' placeholder='Od' isError={isError} />
                -
                <TextField onChange={(value) => setPriceText(textField[0], value)} value={textField[1]} label='€' placeholder='Do' isError={isError} />
            </div>
            <div className='flex justify-between text-sm'>
                <span>{filters.get.priceFrom} €</span>
                <span>{filters.get.priceTo} €</span>
            </div>
            <Slider min={minPrice} max={maxPrice} step={10} value={filters.get.priceFrom} onChange={(value) => setPriceSlider(value, filters.get.priceTo)} />
            <Slider min={minPrice} max={maxPrice} step={10} value={filters.get.priceTo} onChange={(value) => setPriceSlider(filters.get.priceFrom, value)} />
        </div>
    );
}