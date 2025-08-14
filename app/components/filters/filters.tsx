'use client'

import React, { MutableRefObject, useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AgencyBasics, CheckboxOption, Filters as SearchFilters, SelectOption, Variable } from '@/app/lib/utils'
import FilterListIcon from '@mui/icons-material/FilterList'
import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import PaymentIcon from '@mui/icons-material/Payment'
import StarHalfIcon from '@mui/icons-material/StarHalf'
import TuneIcon from '@mui/icons-material/Tune'
import PoolIcon from '@mui/icons-material/Pool'
import LocalParkingIcon from '@mui/icons-material/LocalParking'
import Select from '@/app/components/ui/select'
import TextField from '@/app/components/ui/text-field'
import { MultiRangeSlider } from '@/app/components/ui/slider'
import Rating from '@/app/components/ui/rating'
import Button from '@/app/components/ui/button'
import Checkbox from '@/app/components/ui/checkbox'
import { transportOptions, propertyTypeOptions, offerFilterOptions } from '@/app/lib/options'
import Autocomplete from '@/app/components/ui/autocomplete'
import Underline from '@/app/components/ui/underline'
import { InstantFilterButton } from '../ui/filter-button'

export default function Filters() {
    const [showFilter, setShowFilter] = React.useState<boolean>(false)

    const params = new URLSearchParams(useSearchParams())
    const pathname = usePathname()
    const { replace } = useRouter()

    const filters = useRef<SearchFilters>({
        stars: params.get('stars') || '1',
        priceFrom: params.get('priceFrom') || '0',
        priceTo: params.get('priceTo') || '15000',
        numDays: params.get('numDays') || '',
        agency: params.get('agency') || '',
        apartment: params.get('apartment') || 'true',
        hotel: params.get('hotel') || 'true',
        ship: params.get('ship') || 'true',
        mealPlan: params.get('mealPlan') || 'Sve',
        pool: params.get('pool') || 'false',
        parking: params.get('parking') || 'false',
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
        params.set('ship', filters.current.ship)
        params.set('mealPlan', filters.current.mealPlan)
        params.set('pool', String(filters.current.pool))
        params.set('parking', String(filters.current.parking))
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
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit() }} className={`max-w-[95%] sm:max-w-md fixed sm:static inset-3 bottom-[92px] bg-white rounded border overflow-auto space-y-5 py-5 px-7 sm:px-6 ${className}`}>
            <h2 className='font-bold tracking-wide text-xl w-fit mx-auto'>
                Filteri
                <Underline />
            </h2>
            <Section>
                <SectionTitle>Poređaj po</SectionTitle>
                <SortingFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Tip Ponude</SectionTitle>
                <OfferTypeFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Ukupna Cena</SectionTitle>
                <PriceFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Dužina Putovanja</SectionTitle>
                <NumDaysFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Agencija</SectionTitle>
                <AgencyFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Prevoz</SectionTitle>
                <TransportFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Smeštaj</SectionTitle>
                <PropertyTypeFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Pogodnosti Smeštaja</SectionTitle>
                <AmenitiesFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Plan Ishrane</SectionTitle>
                <MealPlanFilter filters={filters} />
            </Section>
            <Section>
                <SectionTitle>Zvezdice Smeštaja</SectionTitle>
                <StarsFilter filters={filters} />
            </Section>
            <Button type='submit' ariaLabel='Primeni filtere za pretragu'>
                <FilterListIcon fontSize='small' className='mb-1 mr-1' aria-hidden='true' />
                Primeni Filtere
            </Button>
        </form>
    )
}

function Section({ children }: { children: React.ReactNode }) {
    return (
        <fieldset className='space-y-4 p-3.5 bg-secondary rounded border border-border-faint'>
            {children}
        </fieldset>
    )
}

function OfferTypeFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const [activeButton, setActiveButton] = React.useState<string>(filters.current.offer)

    const handleClick = (offer: string): void => {
        setActiveButton(offer)
        filters.current.offer = offer
    }

    return (
        <div className='flex flex-col justify-center gap-3.5'>
            {offerFilterOptions.map((offer) => (
                <OfferButton
                    key={offer.key}
                    label={offer.label}
                    icon={<offer.icon fontSize='small' />}
                    selected={activeButton == offer.key}
                    onClick={() => handleClick(offer.key)}
                />
            ))}
        </div>
    )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return <div className='font-semibold text-base tracking-wide text-center w-full'>{children}</div>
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
                <img
                    src={agency.logo_url}
                    alt={agency.name}
                    className='h-6 w-auto'
                />))])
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
        <div className='w-full space-y-3.5' role='group' aria-label='Opcije prevoza'>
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
        <div className='w-full space-y-3.5' role='group' aria-label='Tipovi smeštaja'>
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
        <div className='p-4 bg-white shadow rounded flex justify-center' aria-label='Mišelinove zvezde smeštaja'>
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
    const maxPrice: number = 15000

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
        <div className='space-y-3.5 pb-3.5' role='group' aria-label='Raspon cena'>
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
                    od <span className='font-semibold text-primary'>{filters.current.priceFrom}</span> €
                </div>
                <div>
                    do <span className='font-semibold text-primary'>{filters.current.priceTo}</span> €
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

function OfferButton({ label, icon, selected, onClick }: { label: string, icon: React.ReactNode, selected: boolean, onClick: () => void }) {
    return (
        <InstantFilterButton selected={selected} onClick={onClick}>
            <div className={`w-2 h-2 rounded-full transition-colors duration-150 ease-linear ${selected ? 'bg-white' : 'bg-icon'}`} />
            <span>{label}</span>
            {icon && <span className={`${selected ? 'text-white' : 'text-icon'} transition-colors duration-150 ease-linear`}>
                {icon}
            </span>}
        </InstantFilterButton>
    )
}

function MealPlanFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const mealPlanOptions: SelectOption[] = [
        new SelectOption('Sve', 'Sve'),
        new SelectOption('BREAKFAST', 'Doručak'),
        new SelectOption('HALF_BOARD', 'Polupansion'),
        new SelectOption('FULL_BOARD', 'Pun Pansion'),
        new SelectOption('ALL_INCLUSIVE', 'All Inclusive'),
        new SelectOption('OWN', 'Sopstvena Prehrana')
    ]

    // Find the current option to display the label instead of the key
    const currentOption = mealPlanOptions.find(option => option.value === filters.current.mealPlan)
    const displayValue = currentOption ? currentOption.label : 'Sve'

    return (
        <Autocomplete
            options={mealPlanOptions}
            value={displayValue}
            onChange={(value: string | null) => {
                // Find the option by label and set the key value
                const selectedOption = mealPlanOptions.find(option => option.label === value)
                filters.current.mealPlan = selectedOption ? selectedOption.value : 'Sve'
            }}
            ariaLabel='Izaberite plan ishrane'
            centered={true}
        />
    )
}

function AmenitiesFilter({ filters }: { filters: MutableRefObject<SearchFilters> }) {
    const amenitiesOptions: CheckboxOption[] = [
        {
            label: 'Bazen',
            value: new Variable(
                filters.current.pool === 'true',
                (value: boolean) => filters.current.pool = String(value)
            ),
            icon: <PoolIcon />
        },
        {
            label: 'Parking',
            value: new Variable(
                filters.current.parking === 'true',
                (value: boolean) => filters.current.parking = String(value)
            ),
            icon: <LocalParkingIcon />
        }
    ]

    return (
        <div className='w-full space-y-3.5' role='group' aria-label='Pogodnosti smeštaja'>
            {amenitiesOptions.map((option, index) => (
                <Checkbox key={index} option={option} />
            ))}
        </div>
    )
}