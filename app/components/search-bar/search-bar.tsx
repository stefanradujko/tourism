'use client'

import { SearchBarParams, SelectOption, Variable } from '@/app/lib/utils'
import { useRouter, useSearchParams } from 'next/navigation'
import dayjs, { Dayjs } from 'dayjs'
import React, { MutableRefObject, useEffect, useRef } from 'react'
import { handleClickOutside } from '@/app/lib/utils'
import Autocomplete from '@/app/components/ui/autocomplete'
import DatePicker from '@/app/components/ui/date-picker'
import HailIcon from '@mui/icons-material/Hail'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import SearchIcon from '@mui/icons-material/Search'
import Select from '@/app/components/ui/select'
import Button from '@/app/components/ui/button'
import Alert from '@/app/components/ui/alert'
import Tooltip from '@/app/components/ui/tooltip'
import LocationOnIcon from '@mui/icons-material/LocationOn'

export default function SearchBar({ propertyPage = false }: { propertyPage?: boolean }) {
    const router = useRouter()
    const params = new URLSearchParams(useSearchParams())

    const [alert, setAlert] = React.useState<boolean>(false)
    const [rerender, setRerender] = React.useState<number>(0)
    const baseParams = useRef<SearchBarParams>({ location: null, startDate: null, numAdults: 2, children: [] })

    useEffect(() => {
        const paramLocation: string | null = params.get('location')
        const paramStartDate: Dayjs | null = dayjs(params.get('startDate') || new Date())
        const paramNumAdults: number = parseInt(params.get('numAdults') || '2')
        const paramChildren: number[] = params.get('children') ? params.get('children')!.split(',').map(Number) : []
        const newBaseParams: SearchBarParams = { location: paramLocation, startDate: paramStartDate, numAdults: paramNumAdults, children: paramChildren }

        baseParams.current = newBaseParams
        setRerender(rerender + 1)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleSubmit = (): void => {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        if (baseParams.current.startDate == null || baseParams.current.startDate <= dayjs(yesterday) || (!propertyPage && baseParams.current.location == null)) {
            setAlert(true)
            return
        }
        setAlert(false)

        if (baseParams.current.location != null) {
            params.set('location', baseParams.current.location)
        }
        params.set('startDate', baseParams.current.startDate.format('DD.MMMM.YYYY'))
        params.set('numAdults', baseParams.current.numAdults.toString())
        params.set('children', baseParams.current.children.join(','))

        const pathname = window.location.pathname
        if (propertyPage && pathname.startsWith(`/pages/search-results/`)) {
            const propertyId = pathname.split('/').pop()
            router.push(`/pages/search-results/${propertyId}?${params.toString()}`)
        } else {
            router.push(`/pages/search-results?${params.toString()}`)
        }
    }

    return (
        <section className='relative z-40' role='search' aria-label='Pretraga putovanja'>
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit() }} className='sm:h-[74px] flex flex-col sm:flex-row rounded-xl sm:rounded-[27px] bg-white backdrop-blur-md shadow p-2 sm:p-1 gap-1.5'>
                <h2 className='sr-only'>Pretraga turističkih ponuda</h2>
                {!propertyPage &&
                    <fieldset className='sm:w-48 sm:rounded-l-[24px] rounded hover:shadow-hover sm:pl-0.5 flex items-center bg-white transition-all duration-300'>
                        <Location baseParams={baseParams} />
                    </fieldset>
                }
                <fieldset className='sm:w-48 rounded hover:shadow-hover sm:p-1.5 sm:pr-3 flex items-center bg-white transition-all duration-300'>
                    <StartDatePicker baseParams={baseParams} />
                </fieldset>
                <fieldset className='sm:w-40 h-full rounded hover:shadow-hover sm:pl-1 bg-white transition-all duration-300'>
                    <People baseParams={baseParams} />
                </fieldset>
                <div className='sm:h-full'>
                    <Button
                        type='submit'
                        ariaLabel='Pretraži putovanja'
                        className='h-14 sm:h-full sm:rounded-r-[24px] rounded px-5 hover:shadow'
                    >
                        <SearchIcon className='mr-2 sm:mr-0' />
                        <span className='sm:hidden'>Pretraži</span>
                    </Button>
                </div>
            </form>
            <Alert enabled={alert} message='Unesite lokaciju i datum u budućnosti!' onClose={() => setAlert(false)} />
        </section >
    )
}

function Location({ baseParams }: { baseParams: MutableRefObject<SearchBarParams> }) {
    const [options, setOptions] = React.useState<string[]>([])

    useEffect(() => {
        const fetchAll = async () => {
            const [locationsRes, countriesRes, propertiesRes, cruisesRes] = await Promise.all([
                fetch('/api/locations'),
                fetch('/api/countries'),
                fetch('/api/properties'),
                fetch('/api/cruises'),
            ])
            if (!locationsRes.ok || !countriesRes.ok || !propertiesRes.ok || !cruisesRes.ok) {
                throw new Error(locationsRes.statusText + ' ' + countriesRes.statusText + ' ' + propertiesRes.statusText + ' ' + cruisesRes.statusText)
            }
            const [locations, countries, properties, cruises] = await Promise.all([
                locationsRes.json(),
                countriesRes.json(),
                propertiesRes.json(),
                cruisesRes.json(),
            ])
            
            // Extract values from different API response formats and filter out invalid data
            const locationValues = Array.isArray(locations) 
                ? locations
                    .filter((loc: unknown) => loc && typeof loc === 'object' && loc !== null && 'value' in loc && typeof (loc as { value: unknown }).value === 'string')
                    .map((loc: { id: string, value: string, country_id: string }) => loc.value)
                : []
            
            const countryValues = Array.isArray(countries)
                ? countries
                    .filter((country: unknown) => country && typeof country === 'object' && country !== null && 'value' in country && typeof (country as { value: unknown }).value === 'string')
                    .map((country: { id: string, value: string }) => country.value)
                : []
            
            const propertyValues = Array.isArray(properties) 
                ? properties.filter((prop: unknown) => prop && typeof prop === 'string')
                : []
            
            const cruiseValues = Array.isArray(cruises)
                ? cruises
                    .filter((cruise: unknown) => cruise && typeof cruise === 'object' && cruise !== null && 'value' in cruise && typeof (cruise as { value: unknown }).value === 'string')
                    .map((cruise: { id: string, value: string, country_id: string | null }) => cruise.value)
                : []
            
            // Separate locations with '-' from other options
            const locationsWithDash = locationValues.filter((loc: string) => loc && loc.includes('-'))
            const otherOptions = new Set([
                ...countryValues,
                ...locationValues.filter((loc: string) => loc && !loc.includes('-')),
                ...propertyValues,
                ...cruiseValues,
            ])
            
            const optionsArray = ['Sve lokacije', ...locationsWithDash, ...Array.from(otherOptions)]
            setOptions(optionsArray)
        }
        fetchAll()
    }, [])

    return (
        <Autocomplete
            options={options.map(option => ({ label: option, value: option }))}
            value={baseParams.current.location}
            onChange={(value: string | null) => baseParams.current.location = value}
            label='Gde Idete?'
            ariaLabel='Izaberite lokaciju putovanja'
            icon={<LocationOnIcon className='text-primary' />}
            className='border-none shadow-none hover:shadow-none h-full tracking-wide'
            dropdownClassName='!mt-3'
            paddingX='4'
            paddingY='4'
        />
    )
}

function StartDatePicker({ baseParams }: { baseParams: MutableRefObject<SearchBarParams> }) {
    const handleDateChange = (value: Dayjs | null): void => {
        baseParams.current.startDate = value
    }

    return (
        <div className='relative group' aria-label='Izaberite datum putovanja'>
            <DatePicker
                date={new Variable(baseParams.current.startDate, handleDateChange)}
                label='Kada Idete?'
                ariaLabel='Izaberite najraniji datum putovanja'
            />
            <Tooltip ariaLabel='Informacije o datumu putovanja' className='hidden xl:block w-full !mt-3'>
                Prikazujemo putovanja 2 meseca unapred
            </Tooltip>
        </div>
    )
}

function People({ baseParams }: { baseParams: MutableRefObject<SearchBarParams> }) {
    const [numAdults, setNumAdults] = React.useState<number>(baseParams.current.numAdults)
    const [numChildren, setNumChildren] = React.useState<number>(baseParams.current.children.length)
    const [isOpen, setIsOpen] = React.useState<boolean>(false)

    const dropdownRef = React.useRef<HTMLDivElement>(null)

    const ages: SelectOption<number>[] = Array.from({ length: 15 }, (_, index) => new SelectOption(index, index.toString()))

    useEffect(() => {
        setNumAdults(baseParams.current.numAdults)
        setNumChildren(baseParams.current.children.length)
    }, [baseParams])

    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setIsOpen(false))
    }, [])

    const changeNumAdults = (value: number): void => {
        if (value >= 1 && value <= 5) {
            setNumAdults(value)
            baseParams.current.numAdults = value
        }
    }

    const changeNumChildren = (value: number): void => {
        if (value >= 0 && value < 5) {
            setNumChildren(value)

            if (value > baseParams.current.children.length) {
                const newAges = [...baseParams.current.children]
                for (let i = baseParams.current.children.length; i < value; i++) {
                    newAges.push(0)
                }
                baseParams.current.children = newAges
            } else if (value < baseParams.current.children.length) {
                const newAges = baseParams.current.children.slice(0, value)
                baseParams.current.children = newAges
            }
        }
    }

    const changeChildAge = (age: number, index: number): void => {
        const newAges = [...baseParams.current.children]
        newAges[index] = age
        baseParams.current.children = newAges
    }

    return (
        <div className='relative h-14 sm:h-full w-full' ref={dropdownRef} aria-label='Izaberite broj putnika'>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className='relative h-full w-full flex items-center justify-between px-4 py-2.5'
                aria-expanded={isOpen}
                aria-controls='travelers-dropdown'
            >
                <div className='tracking-wide'>{numAdults + numChildren} putnika</div>
                <HailIcon className='text-primary' aria-hidden='true' />
                <div className='absolute left-4 top-[5px] text-xs text-strong font-semibold'>
                    Koliko Putnika?
                </div>
            </button>
            {isOpen &&
                <div id='travelers-dropdown' className='mt-1.5 w-60 absolute left-1/2 -translate-x-1/2 shadow z-50 rounded bg-white px-5 py-4 space-y-3'>
                    <div className='flex items-center justify-between'>
                        <div className='w-20'> Odrasli:</div>
                        <IconButton onClick={() => changeNumAdults(numAdults - 1)} ariaLabel='Smanji broj odraslih'>
                            <RemoveIcon />
                        </IconButton>
                        <div className='w-4 text-center'>{numAdults}</div>
                        <IconButton onClick={() => changeNumAdults(numAdults + 1)} ariaLabel='Povećaj broj odraslih'>
                            <AddIcon />
                        </IconButton>
                    </div>
                    <div className='flex items-center justify-between'>
                        <div className='w-20'>Deca:</div>
                        <IconButton onClick={() => changeNumChildren(numChildren - 1)} ariaLabel='Smanji broj dece'>
                            <RemoveIcon />
                        </IconButton>
                        <div className='w-4 text-center'>{numChildren}</div>
                        <IconButton onClick={() => changeNumChildren(numChildren + 1)} ariaLabel='Povećaj broj dece'>
                            <AddIcon />
                        </IconButton>
                    </div>
                    {numChildren > 0 &&
                        baseParams.current.children.map((child, index) => (
                            <div key={index} className='flex items-center justify-between'>
                                <div>Dete {index + 1}:</div>
                                <div className='w-28'>
                                    <Select
                                        options={ages}
                                        selectedOption={new Variable(child, (value: number) => changeChildAge(value, index))}
                                        selectedIcon={<div className='ml-1'>god.</div>}
                                        paddingX='3'
                                        paddingY='3'
                                        ariaLabel={`Izaberite starost deteta ${index + 1}`}
                                    />
                                </div>
                            </div>
                        ))
                    }
                </div>
            }
        </div>
    )
}

function IconButton({ children, onClick, ariaLabel }: { children: React.ReactNode, onClick: () => void, ariaLabel: string }) {
    return (
        <button
            className='text-primary rounded-full hover:bg-secondary p-1'
            type='button'
            onClick={onClick}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    )
}
