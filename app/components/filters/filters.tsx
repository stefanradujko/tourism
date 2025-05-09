'use client'

import React, { useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import NextImage from 'next/image'
import { AgencyBasics, CheckboxOption, Filters as SearchFilters, SelectOption, Variable } from '@/app/lib/utils'
import ApartmentIcon from '@mui/icons-material/Apartment'
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus'
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar'
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage'
import FilterListIcon from '@mui/icons-material/FilterList'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import PaymentIcon from '@mui/icons-material/Payment'
import StarHalfIcon from '@mui/icons-material/StarHalf'
import TuneIcon from '@mui/icons-material/Tune'
import Select from '@/app/components/ui/select'
import TextField from '@/app/components/ui/text-field'
import Slider from '@/app/components/ui/slider'
import Rating from '@/app/components/ui/rating'
import Button from '@/app/components/ui/button'
import Checkbox from '@/app/components/ui/checkbox'

export default function Filters() {
    const params = new URLSearchParams(useSearchParams())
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
        <section className='relative z-30 sm:z-0' role='complementary' aria-label='Filteri za putovanja'>
            <div className='sm:hidden fixed bottom-0 left-0 right-0 bg-white w-screen p-3 border-t'>
                <Button
                    onClick={() => setShowFilter(!showFilter)}
                    ariaLabel={showFilter ? 'Sakrij filtere' : 'Prikaži filtere'}
                >
                    <TuneIcon />
                </Button>
            </div>
            {showFilter &&
                <form onSubmit={(e) => { e.preventDefault(); handleSubmit() }} className='max-w-[95%] sm:max-w-md fixed sm:static inset-3 bottom-20 border bg-white rounded shadow overflow-auto space-y-4 p-4'>
                    <h2 className='text-center font-bold text-xl border-b border-primary pb-3'>
                        <FilterListIcon className='text-primary mb-1 mr-1' aria-hidden='true' />
                        Filteri
                    </h2>
                    <fieldset className='space-y-4'>
                        <Legend>Poređaj po</Legend>
                        <SortingFilter filters={filters} />
                    </fieldset>
                    <fieldset className='space-y-4'>
                        <Legend>Cena</Legend>
                        <PriceFilter filters={filters} />
                    </fieldset>
                    <fieldset className='space-y-4'>
                        <Legend>Dužina putovanja</Legend>
                        <NumDaysFilter filters={filters} />
                    </fieldset>
                    <fieldset className='space-y-4'>
                        <Legend>Agencija</Legend>
                        <AgencyFilter filters={filters} />
                    </fieldset>
                    <fieldset className='space-y-4'>
                        <Legend>Prevoz</Legend>
                        <TransportFilter filters={filters} />
                    </fieldset>
                    <fieldset className='space-y-4'>
                        <Legend>Smeštaj</Legend>
                        <PropertyTypeFilter filters={filters} />
                    </fieldset>
                    <fieldset className='space-y-4'>
                        <Legend>Zvezdice smeštaja</Legend>
                        <StarsFilter filters={filters} />
                    </fieldset>
                    <Button type='submit' ariaLabel='Primeni filtere za pretragu'>
                        <FilterListIcon fontSize='small' className='mb-1 mr-1' aria-hidden='true' />
                        Primeni Filtere
                    </Button>
                </form>
            }
        </section>
    )
}

function Legend({ children }: { children: React.ReactNode }) {
    return <legend className='font-semibold text-center w-full'>{children}</legend>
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
            setOptions((prevOptions) => [...prevOptions, ...numDays.map((option) => new SelectOption(option, option))])
        }
        fetchNumDays()
    }, [])

    return (
        <Select
            options={options}
            selectedOption={new Variable(filters.get.numDays, (value: string) => filters.set({ ...filters.get, numDays: value }))}
            selectedIcon={<CalendarMonthIcon aria-hidden='true' />}
            ariaLabel='Izaberite dužinu putovanja'
        />
    )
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
            setOptions((prevOptions) => [...prevOptions, ...agencies.map((agency) => new SelectOption(agency.name, agency.name,
                <NextImage src={'/' + agency.logo_url} alt={agency.name} className='h-6 w-auto' width={40} height={25} />))])
        }
        fetchAgencyLogos()
    }, [])

    return (
        <Select
            options={options}
            selectedOption={new Variable(filters.get.agency, (value: string) => filters.set({ ...filters.get, agency: value }))}
            ariaLabel='Izaberite turističku agenciju'
        />
    )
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
    return (
        <Select
            options={options}
            selectedOption={new Variable(filters.get.sortBy, (value: string) => filters.set({ ...filters.get, sortBy: value }))}
            ariaLabel='Izaberite način sortiranja'
        />
    )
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
        <div className='w-full space-y-2.5' role='group' aria-label='Opcije prevoza'>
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
        <div className='w-full space-y-2.5' role='group' aria-label='Tipovi smeštaja'>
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
        <div className='flex justify-center' aria-label='Mišelinove zvezde smeštaja'>
            <Rating
                value={parseInt(filters.get.numStars)}
                onChange={(value) => handleSubmit(value)}
                label={true}
                className='-mt-1.5'
                ariaLabel='Minimalni broj zvezdica'
            />
        </div>
    )
}

function PriceFilter({ filters }: { filters: Variable<SearchFilters> }) {
    const [isError, setIsError] = React.useState<boolean>(false)
    const [textField, setTextField] = React.useState<number[]>([parseInt(filters.get.priceFrom), parseInt(filters.get.priceTo)])

    const minPrice: number = 0
    const maxPrice: number = 4000

    const setPriceText = (from: number, to: number): void => {
        setTextField([from, to])

        if (from <= to && from >= minPrice && to <= maxPrice) {
            filters.set({ ...filters.get, priceFrom: from.toString(), priceTo: to.toString() })
            setIsError(false)
        } else {
            setIsError(true)
        }
    }

    const setPriceSlider = (from: number, to: number): void => {
        if (from <= to) {
            filters.set({ ...filters.get, priceFrom: from.toString(), priceTo: to.toString() })
            setTextField([from, to])
            setIsError(false)
        }
    }

    return (
        <div className='space-y-2.5' role='group' aria-label='Raspon cena'>
            <div className='flex justify-center items-center gap-2'>
                <TextField
                    type='number'
                    onChange={(value: number) => setPriceText(value, textField[1])}
                    value={textField[0]}
                    label='€'
                    placeholder='Od'
                    isError={isError}
                    ariaLabel='Minimalna cena'
                />
                <span aria-hidden='true'>-</span>
                <TextField
                    type='number'
                    onChange={(value: number) => setPriceText(textField[0], value)}
                    value={textField[1]}
                    label='€'
                    placeholder='Do'
                    isError={isError}
                    ariaLabel='Maksimalna cena'
                />
            </div>
            <div className='flex justify-between text-sm'>
                <span>{filters.get.priceFrom} €</span>
                <span>{filters.get.priceTo} €</span>
            </div>
            <Slider
                min={minPrice}
                max={maxPrice}
                step={10}
                value={parseInt(filters.get.priceFrom)}
                onChange={(value) => setPriceSlider(value, parseInt(filters.get.priceTo))}
                ariaLabel='Minimalna cena'
            />
            <Slider
                min={minPrice}
                max={maxPrice}
                step={10}
                value={parseInt(filters.get.priceTo)}
                onChange={(value) => setPriceSlider(parseInt(filters.get.priceFrom), value)}
                ariaLabel='Maksimalna cena'
            />
        </div>
    );
}