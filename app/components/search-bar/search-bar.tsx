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

    const handleSubmit = (type: string): void => {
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
        params.set('offer', type)

        const pathname = window.location.pathname
        if (propertyPage && pathname.startsWith(`/pages/search-results/`)) {
            const propertyId = pathname.split('/').pop()
            router.push(`/pages/search-results/${propertyId}?${params.toString()}`)
        } else {
            router.push(`/pages/search-results?${params.toString()}`)
        }
    }

    return (
        <section className='relative' role='search' aria-label='Pretraga putovanja'>
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit('STANDARD') }} className='flex flex-col sm:flex-row sm:h-16 rounded-2xl sm:rounded-3xl bg-white z-50 shadow p-2 sm:p-0 gap-2 sm:gap-0'>
                <h2 className='sr-only'>Pretraga turističkih ponuda</h2>
                {!propertyPage &&
                    <fieldset className='sm:w-48 rounded-xl sm:rounded-3xl hover:bg-secondary sm:p-1 flex items-center border sm:border-0 transition-shadow duration-200'>
                        <Location baseParams={baseParams} />
                    </fieldset>
                }
                <fieldset className='sm:w-48 rounded-xl sm:rounded-3xl hover:bg-secondary sm:p-1 flex items-center border sm:border-0 transition-shadow duration-200'>
                    <StartDatePicker baseParams={baseParams} />
                </fieldset>
                <fieldset className='h-full rounded-xl sm:rounded-3xl hover:bg-secondary border sm:border-0 transition-shadow duration-200'>
                    <People baseParams={baseParams} />
                </fieldset>
                <div className='sm:h-full sm:p-[2.5px]'>
                    <Button
                        type='submit'
                        ariaLabel='Pretraži putovanja'
                        className='rounded-xl sm:rounded-3xl px-5 h-full'
                    >
                        <SearchIcon className='mr-2 sm:mr-0' />
                        <span className='sm:hidden'>Pretraži</span>
                    </Button>
                </div>
            </form>
            {!propertyPage &&
                <nav className='absolute w-[90%] sm:w-[50%] top-full sm:top-0 grid grid-cols-2 left-1/2 sm:-translate-y-full -translate-x-1/2 text-sm rounded-b-2xl sm:rounded-b-none sm:rounded-t-3xl bg-primary -z-10'>
                    <Button
                        paddingX='2'
                        paddingY='4'
                        className='rounded-none rounded-bl-2xl sm:rounded-bl-none sm:rounded-tl-3xl sm:hover:-translate-y-[1px] sm:px-4 sm:py-3'
                        onClick={() => handleSubmit('FIRST_MINUTE')}
                        ariaLabel='Pretraži First Minute ponude'
                    >
                        First Minute
                    </Button>
                    <Button
                        paddingX='2'
                        paddingY='4'
                        className='rounded-none rounded-br-2xl sm:rounded-br-none sm:rounded-tr-3xl sm:hover:-translate-y-[1px] sm:px-4 sm:py-3'
                        onClick={() => handleSubmit('LAST_MINUTE')}
                        ariaLabel='Pretraži Last Minute ponude'
                    >
                        Last Minute
                    </Button>
                </nav>
            }
            <Alert enabled={alert} message='Unesite lokaciju i datum u budućnosti!' onClose={() => setAlert(false)} />
        </section >
    )
}

function Location({ baseParams }: { baseParams: MutableRefObject<SearchBarParams> }) {
    const [options, setOptions] = React.useState<string[]>([])

    useEffect(() => {
        const fetchAll = async () => {
            const [locationsRes, countriesRes, propertiesRes] = await Promise.all([
                fetch('/api/locations'),
                fetch('/api/countries'),
                fetch('/api/properties'),
            ])
            if (!locationsRes.ok || !countriesRes.ok || !propertiesRes.ok) {
                throw new Error(locationsRes.statusText + ' ' + countriesRes.statusText + ' ' + propertiesRes.statusText)
            }
            const [locations, countries, properties] = await Promise.all([
                locationsRes.json(),
                countriesRes.json(),
                propertiesRes.json(),
            ])
            const merged = new Set([
                ...countries,
                ...locations,
                ...properties,
            ])
            setOptions(Array.from(merged))
        }
        fetchAll()
    }, [])

    return (
        <Autocomplete
            options={options.map(option => ({ label: option, value: option }))}
            value={baseParams.current.location}
            onChange={(value: string | null) => baseParams.current.location = value}
            label='Lokacija'
            ariaLabel='Izaberite lokaciju putovanja'
            className='border-none shadow-none hover:shadow-none'
        />
    )
}

function StartDatePicker({ baseParams }: { baseParams: MutableRefObject<SearchBarParams> }) {
    const [showTooltip, setShowTooltip] = React.useState<boolean>(false)

    const handleDateChange = (value: Dayjs | null): void => {
        baseParams.current.startDate = value
        setShowTooltip(false)
    }

    return (
        <div className='relative'
            onMouseEnter={() => { if (window.innerWidth > 640) setShowTooltip(true) }}
            onMouseLeave={() => setShowTooltip(false)}
            aria-label='Izaberite datum putovanja'
        >
            <DatePicker
                date={new Variable(baseParams.current.startDate, handleDateChange)}
                label='Najraniji datum'
                ariaLabel='Izaberite najraniji datum putovanja'
            />
            {showTooltip && <Tooltip ariaLabel='Informacije o datumu putovanja' className='w-full' offset={1}> Prikazujemo putovanja 2 meseca unapred </Tooltip>}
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
        <div className='relative h-full w-full' ref={dropdownRef} aria-label='Izaberite broj putnika'>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className='h-full w-full flex items-center justify-center gap-1 px-4 py-2.5'
                aria-expanded={isOpen}
                aria-controls='travelers-dropdown'
            >
                <div className='mt-1 text-lg'>{numAdults + numChildren}</div>
                <HailIcon className='text-primary' aria-hidden='true' />
            </button>
            {isOpen &&
                <div id='travelers-dropdown' className='w-fit absolute left-1/2 -translate-x-1/2 shadow z-50 rounded bg-white p-4 border space-y-2'>
                    <div className='flex items-center gap-3'>
                        <div className='w-16'> Odrasli:</div>
                        <IconButton onClick={() => changeNumAdults(numAdults - 1)} ariaLabel='Smanji broj odraslih'>
                            <RemoveIcon />
                        </IconButton>
                        <div>{numAdults}</div>
                        <IconButton onClick={() => changeNumAdults(numAdults + 1)} ariaLabel='Povećaj broj odraslih'>
                            <AddIcon />
                        </IconButton>
                    </div>
                    <div className='flex items-center gap-3'>
                        <div className='w-16'>Deca:</div>
                        <IconButton onClick={() => changeNumChildren(numChildren - 1)} ariaLabel='Smanji broj dece'>
                            <RemoveIcon />
                        </IconButton>
                        <div>{numChildren}</div>
                        <IconButton onClick={() => changeNumChildren(numChildren + 1)} ariaLabel='Povećaj broj dece'>
                            <AddIcon />
                        </IconButton>
                    </div>
                    {numChildren > 0 &&
                        baseParams.current.children.map((child, index) => (
                            <div key={index} className='flex items-center gap-3'>
                                <div className='w-16'>Dete {index + 1}:</div>
                                <div className='w-24'>
                                    <Select
                                        options={ages}
                                        selectedOption={new Variable(child, (value: number) => changeChildAge(value, index))}
                                        selectedIcon={<div className='ml-1'>god.</div>}
                                        paddingX='3'
                                        paddingY='2'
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
