'use client'

import { SearchBarParams, SelectOption, Variable } from '@/app/lib/utils'
import { useRouter, useSearchParams } from 'next/navigation'
import dayjs, { Dayjs } from 'dayjs'
import React, { useEffect } from 'react'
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

let savedBaseParams: SearchBarParams | null = null

export default function SearchBar() {
    const [alert, setAlert] = React.useState<boolean>(false)

    const router = useRouter()
    const params = new URLSearchParams(useSearchParams());

    const [baseParams, setBaseParams] = React.useState<SearchBarParams>({ location: null, startDate: null, numAdults: 2, children: [] })
    const baseParamsVariable = new Variable(baseParams, setBaseParams)

    useEffect(() => {
        if (savedBaseParams) {
            setBaseParams(savedBaseParams)
        } else {
            const paramLocation: string | null = params.get('location')
            const paramStartDate: Dayjs | null = dayjs(params.get('startDate') || new Date())
            const paramNumAdults: number = parseInt(params.get('numAdults') || '2')
            const paramChildren: number[] = params.get('children')?.split(',').map(Number) || []
            const newBaseParams: SearchBarParams = { location: paramLocation, startDate: paramStartDate, numAdults: paramNumAdults, children: paramChildren }

            setBaseParams(newBaseParams)
            savedBaseParams = newBaseParams
        }
    }, [])

    const handleSubmit = (type: string): void => {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        if (baseParams.location == null || baseParams.startDate == null || baseParams.startDate <= dayjs(yesterday)) {
            setAlert(true)
            return
        }
        setAlert(false)

        params.set('location', baseParams.location)
        params.set('startDate', baseParams.startDate.format('DD.MMMM.YYYY'))
        params.set('numAdults', baseParams.numAdults.toString())
        params.set('children', baseParams.children.join(','))
        params.set('offer', type)

        savedBaseParams = baseParams

        const pathname = window.location.pathname
        if (pathname.startsWith('/pages/property/')) {
            const propertyId = pathname.split('/').pop()
            router.push(`/pages/property/${propertyId}?${params.toString()}`)
        } else {
            router.push(`/pages/search-results?${params.toString()}`)
        }
    }

    return (
        <section className='relative' role='search' aria-label='Pretraga putovanja'>
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit('STANDARD') }} className='sm:h-16 flex-row sm:flex rounded-3xl bg-white z-50 shadow'>
                <h2 className="sr-only">Pretraga turističkih ponuda</h2>
                <fieldset className='sm:w-48 h-full rounded-3xl hover:bg-secondary p-1'>
                    <Location baseParams={baseParamsVariable} />
                </fieldset>
                <fieldset className='sm:w-48 h-full rounded-3xl hover:bg-secondary p-1'>
                    <StartDatePicker baseParams={baseParamsVariable} />
                </fieldset>
                <fieldset className='h-full rounded-3xl hover:bg-secondary'>
                    <People baseParams={baseParamsVariable} />
                </fieldset>
                <div className='h-16 sm:h-full p-[2.5px]'>
                    <Button
                        type='submit'
                        ariaLabel='Pretraži putovanja'
                        className='rounded-3xl px-5 h-full'
                    >
                        <SearchIcon />
                    </Button>
                </div>
            </form>
            <nav className='absolute w-[85%] sm:w-[50%] top-full sm:top-0 grid grid-cols-2 left-1/2 sm:-translate-y-full -translate-x-1/2 text-sm'>
                <Button
                    className='rounded-none rounded-bl-3xl sm:rounded-bl-none sm:rounded-tl-3xl sm:hover:-translate-y-[1px] transition-transform duration-100 ease-linear'
                    onClick={() => handleSubmit('FIRST_MINUTE')}
                    ariaLabel='Pretraži First Minute ponude'
                >
                    First Minute
                </Button>
                <Button
                    className='rounded-none rounded-br-3xl sm:rounded-br-none sm:rounded-tr-3xl sm:hover:-translate-y-[1px] transition-transform duration-100 ease-linear'
                    onClick={() => handleSubmit('LAST_MINUTE')}
                    ariaLabel='Pretraži Last Minute ponude'
                >
                    Last Minute
                </Button>
            </nav>
            {alert && <Alert message='Unesite lokaciju i datum u budućnosti!' onClose={() => setAlert(false)} />}
        </section >
    )
}

function Location({ baseParams }: { baseParams: Variable<SearchBarParams> }) {
    const [locations, setLocations] = React.useState<string[]>([])

    useEffect(() => {
        const fetchLocations = async () => {
            const response = await fetch('/api/locations')
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            setLocations(await response.json())
        }
        fetchLocations()
    }, [])

    return (
        <Autocomplete
            locations={locations}
            chosenLocation={new Variable(baseParams.get.location, (value: string | null) => baseParams.set({ ...baseParams.get, location: value }))}
            label='Lokacija'
            ariaLabel='Izaberite lokaciju putovanja'
        />
    )
}

function StartDatePicker({ baseParams }: { baseParams: Variable<SearchBarParams> }) {
    const [showTooltip, setShowTooltip] = React.useState<boolean>(false)
    return (
        <div className='relative'
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            aria-label='Izaberite datum putovanja'
        >
            <DatePicker
                date={new Variable(baseParams.get.startDate, (value: Dayjs | null) => baseParams.set({ ...baseParams.get, startDate: value }))}
                label='Najraniji datum'
                ariaLabel='Izaberite najraniji datum putovanja'
            />
            {showTooltip && <Tooltip ariaLabel='Informacije o datumu putovanja' className='w-full'> Prikazujemo putovanja 2 meseca unapred </Tooltip>}
        </div>
    )
}

function People({ baseParams }: { baseParams: Variable<SearchBarParams> }) {
    const ages: SelectOption<number>[] = Array.from({ length: 15 }, (_, index) => new SelectOption(index, index.toString()))
    const [numChildren, setNumChildren] = React.useState<number>(baseParams.get.children.length)
    const [isOpen, setIsOpen] = React.useState<boolean>(false)
    const dropdownRef = React.useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [])

    useEffect(() => {
        setNumChildren(baseParams.get.children.length);
    }, [baseParams.get.children.length]);

    const changeNumAdults = (value: number): void => {
        if (value >= 1 && value <= 5) {
            baseParams.set({ ...baseParams.get, numAdults: value })
        }
    }

    const changeNumChildren = (value: number): void => {
        if (value >= 0 && value < 5) {
            setNumChildren(value)

            if (value > baseParams.get.children.length) {
                const newAges = [...baseParams.get.children]
                for (let i = baseParams.get.children.length; i < value; i++) {
                    newAges.push(0)
                }
                baseParams.set({ ...baseParams.get, children: newAges })
            } else if (value < baseParams.get.children.length) {
                const newAges = baseParams.get.children.slice(0, value)
                baseParams.set({ ...baseParams.get, children: newAges })
            }
        }
    }

    const changeChildAge = (age: number, index: number): void => {
        const newAges = [...baseParams.get.children]
        newAges[index] = age
        baseParams.set({ ...baseParams.get, children: newAges })
    }

    return (
        <div className='relative h-full w-full' ref={dropdownRef} aria-label='Izaberite broj putnika'>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className='h-full w-full flex items-center justify-center gap-1 px-4 py-2'
                aria-expanded={isOpen}
                aria-controls='travelers-dropdown'
            >
                <div className='mt-1 text-lg'>{baseParams.get.numAdults + numChildren}</div>
                <HailIcon className='text-primary' aria-hidden='true' />
            </button>
            {isOpen &&
                <div id='travelers-dropdown' className='w-fit absolute mt-1 left-1/2 -translate-x-1/2 shadow z-50 rounded bg-white p-4 border space-y-2'>
                    <div className='flex items-center gap-3'>
                        <div className='w-16'> Odrasli:</div>
                        <IconButton onClick={() => changeNumAdults(baseParams.get.numAdults - 1)} ariaLabel='Smanji broj odraslih'>
                            <RemoveIcon />
                        </IconButton>
                        <div>{baseParams.get.numAdults}</div>
                        <IconButton onClick={() => changeNumAdults(baseParams.get.numAdults + 1)} ariaLabel='Povećaj broj odraslih'>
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
                        baseParams.get.children.map((child, index) => (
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
