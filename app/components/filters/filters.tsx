'use client'

import React, { MutableRefObject, useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import NextImage from 'next/image'
import { AgencyBasics, CheckboxOption, Filters as SearchFilters, SelectOption, Variable } from '@/app/lib/utils'
import FilterListIcon from '@mui/icons-material/FilterList'
import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import PaymentIcon from '@mui/icons-material/Payment'
import StarHalfIcon from '@mui/icons-material/StarHalf'
import TuneIcon from '@mui/icons-material/Tune'
import Select from '@/app/components/ui/select'
import TextField from '@/app/components/ui/text-field'
import { MultiRangeSlider } from '@/app/components/ui/slider'
import Rating from '@/app/components/ui/rating'
import Button from '@/app/components/ui/button'
import Checkbox from '@/app/components/ui/checkbox'
import { transportOptions, propertyTypeOptions, offerFilterOptions } from '@/app/lib/options'
import Autocomplete from '@/app/components/ui/autocomplete'
import FilterButton from '@/app/components/ui/filter-button'

export default function Filters() {
    const [showFilter, setShowFilter] = React.useState<boolean>(false)

    const params = new URLSearchParams(useSearchParams())
    const pathname = usePathname()
    const { replace } = useRouter()

    const filters = useRef<SearchFilters>({
        stars: params.get('stars') || '1',
        priceFrom: params.get('priceFrom') || '0',
        priceTo: params.get('priceTo') || '4000',
        numDays: params.get('numDays') || '',
        agency: params.get('agency') || '',
        apartment: params.get('apartment') || 'true',
        hotel: params.get('hotel') || 'true',
        bus: params.get('bus') || 'true',
        plane: params.get('plane') || 'true',
        own: params.get('own') || 'true',
        sortBy: params.get('sortBy') || 'date',
        offer: params.get('offer') || 'STANDARD'
    })

    const handleSubmit = (): void => {
        params.set('stars', filters.current.stars)
        params.set('priceFrom', filters.current.priceFrom)
        params.set('priceTo', filters.current.priceTo)
        params.set('numDays', filters.current.numDays)
        params.set('agency', filters.current.agency)
        params.set('apartment', filters.current.apartment)
        params.set('hotel', filters.current.hotel)
        params.set('bus', String(filters.current.bus))
        params.set('plane', String(filters.current.plane))
        params.set('own', String(filters.current.own))
        params.set('sortBy', filters.current.sortBy)
        params.set('offer', filters.current.offer)

        replace(`${pathname}?${params.toString()}`)
    }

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
            {showFilter && <FiltersCard filters={filters} handleSubmit={handleSubmit} className='sm:hidden' />}
            <FiltersCard filters={filters} handleSubmit={handleSubmit} className='hidden sm:block' />
        </section>
    )
}

function FiltersCard({ filters, handleSubmit, className }: { filters: MutableRefObject<SearchFilters>, handleSubmit: () => void, className?: string }) {
    return (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit() }} className={`max-w-[95%] sm:max-w-md fixed sm:static inset-3 bottom-20 bg-white rounded shadow overflow-auto space-y-4 py-4 px-10 sm:px-6 ${className}`}>
            <h2 className='text-center font-bold text-xl border-b border-primary pb-3'>
                <FilterListIcon className='text-primary mb-1 mr-1' aria-hidden='true' />
                Filteri
            </h2>
            <fieldset className='space-y-4'>
                <Legend>Poređaj po</Legend>
                <SortingFilter filters={filters} />
            </fieldset>
            <fieldset className='space-y-4'>
                <Legend>Tip Ponude</Legend>
                <OfferTypeFilter filters={filters} />
            </fieldset>
            <fieldset className='space-y-4'>
                <Legend>Cena po Osobi</Legend>
                <PriceFilter filters={filters} />
            </fieldset>
            <fieldset className='space-y-4'>
                <Legend>Dužina Putovanja</Legend>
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
                <Legend>Zvezdice Smeštaja</Legend>
                <StarsFilter filters={filters} />
            </fieldset>
            <Button type='submit' ariaLabel='Primeni filtere za pretragu'>
                <FilterListIcon fontSize='small' className='mb-1 mr-1' aria-hidden='true' />
                Primeni Filtere
            </Button>
        </form>
    )
}

function OfferTypeFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const [activeButton, setActiveButton] = React.useState<string>(filters.current.offer)

    const handleClick = (offer: string): void => {
        setActiveButton(offer)
        filters.current.offer = offer
    }

    return (
        <div className='flex justify-center gap-2'>
            {offerFilterOptions.map((offer) => (
                <FilterButton
                    key={offer.key}
                    label={offer.label}
                    icon={<offer.icon fontSize='small' />}
                    selected={activeButton == offer.key}
                    onClick={() => handleClick(offer.key)}
                    horizontal={false}
                    paddingX='2.5'
                    className='border font-normal'
                />
            ))}
        </div>
    )
}

function Legend({ children }: { children: React.ReactNode }) {
    return <legend className='font-semibold text-center w-full'>{children}</legend>
}

function NumDaysFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const [options, setOptions] = React.useState<string[]>(['Sve'])

    useEffect(() => {
        const fetchNumDays = async () => {
            const response = await fetch('/api/num-days')
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            const numDays: number[] = await response.json()
            setOptions(['Sve', ...numDays.map((option) => option.toString())])
        }
        fetchNumDays()
    }, [])

    return (
        <Autocomplete
            options={options.map(option => ({ label: option, value: option }))}
            value={filters.current.numDays}
            onChange={(value: string | null) => filters.current.numDays = value || 'Sve'}
            ariaLabel='Izaberite dužinu putovanja'
            centered={true}
        />
    )
}

function AgencyFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const [options, setOptions] = React.useState<SelectOption[]>([new SelectOption('Sve', 'Sve')])

    useEffect(() => {
        const fetchAgencyLogos = async () => {
            const response = await fetch('/api/agencies')
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            const agencies: AgencyBasics[] = await response.json()
            setOptions([new SelectOption('Sve', 'Sve'), ...agencies.map((agency) => new SelectOption(agency.name, agency.name,
                <NextImage src={'/' + agency.logo_url} alt={agency.name} className='h-6 w-auto' width={40} height={25} />))])
        }
        fetchAgencyLogos()
    }, [])

    return (
        <Autocomplete
            options={options}
            value={filters.current.agency}
            onChange={(value: string | null) => filters.current.agency = value || 'Sve'}
            ariaLabel='Izaberite turističku agenciju'
            centered={true}
        />
    )
}

function SortingFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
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
            label: 'Broju Zvezdica',
            icon: <StarHalfIcon />
        },
    ]
    return (
        <Select
            options={options}
            selectedOption={new Variable(filters.current.sortBy, (value: string) => filters.current.sortBy = value)}
            ariaLabel='Izaberite način sortiranja'
        />
    )
}

function TransportFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const transportationOptions: CheckboxOption[] = transportOptions.map(option => ({
        label: option.label,
        value: new Variable(
            filters.current[option.key.toLowerCase() as keyof SearchFilters] == 'true',
            (value: boolean) => filters.current[option.key.toLowerCase() as keyof SearchFilters] = String(value)
        ),
        icon: <option.icon />
    }))

    return (
        <div className='w-full space-y-3' role='group' aria-label='Opcije prevoza'>
            {transportationOptions.map((option, index) => (
                <Checkbox key={index} option={option} />
            ))}
        </div>
    )
}

function PropertyTypeFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const propertyTypeCheckboxOptions: CheckboxOption[] = propertyTypeOptions.map(option => ({
        label: option.label,
        value: new Variable(
            filters.current[option.key.toLowerCase() as keyof SearchFilters] == 'true',
            (value: boolean) => filters.current[option.key.toLowerCase() as keyof SearchFilters] = String(value)
        ),
        icon: <option.icon />
    }))

    return (
        <div className='w-full space-y-3' role='group' aria-label='Tipovi smeštaja'>
            {propertyTypeCheckboxOptions.map((option, index) => (
                <Checkbox key={index} option={option} />
            ))}
        </div>
    )
}

function StarsFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const handleSubmit = (stars: number | null): void => {
        filters.current.stars = stars?.toString() || '1'
    }

    return (
        <div className='flex justify-center' aria-label='Mišelinove zvezde smeštaja'>
            <Rating
                value={parseInt(filters.current.stars)}
                onChange={(value) => handleSubmit(value)}
                label={true}
                className='-mt-1.5'
                ariaLabel='Minimalni broj zvezdica'
            />
        </div>
    )
}

function PriceFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const [isError, setIsError] = React.useState<boolean>(false)
    const [textField, setTextField] = React.useState<number[]>([parseInt(filters.current.priceFrom), parseInt(filters.current.priceTo)])

    const minPrice: number = 0
    const maxPrice: number = 4000

    const setPriceText = (from: number, to: number): void => {
        setTextField([from, to])

        if (from <= to && from >= minPrice && to <= maxPrice) {
            filters.current.priceFrom = from.toString()
            filters.current.priceTo = to.toString()
            setIsError(false)
        } else {
            setIsError(true)
        }
    }

    const setPriceSlider = (from: number, to: number): void => {
        filters.current.priceFrom = from.toString()
        filters.current.priceTo = to.toString()
        setTextField([from, to])
        setIsError(false)
    }

    return (
        <div className='space-y-2.5 pb-2.5' role='group' aria-label='Raspon cena'>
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
                <div>
                    od <span className='font-medium'>{filters.current.priceFrom}</span> €
                </div>
                <div>
                    do <span className='font-medium'>{filters.current.priceTo}</span> €
                </div>
            </div>
            <MultiRangeSlider
                min={minPrice}
                max={maxPrice}
                step={10}
                minValue={parseInt(filters.current.priceFrom)}
                maxValue={parseInt(filters.current.priceTo)}
                onRangeChange={(minValue, maxValue) => setPriceSlider(minValue, maxValue)}
                ariaLabel='Raspon cena'
            />
        </div>
    )
}