'use client'

import { BaseParams, SelectOption, Variable } from '../../lib/utils';
import { useRouter, useSearchParams } from 'next/navigation';
import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';
import Autocomplete from '../ui/autocomplete';
import DatePicker from '../ui/date-picker';
import HailIcon from '@mui/icons-material/Hail';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import SearchIcon from '@mui/icons-material/Search';
import Select from '../ui/select';
import Button from '../ui/button';
import Alert from '../ui/alert';

let savedBaseParams: BaseParams | null = null

export default function SearchBar() {
    const [alert, setAlert] = React.useState<boolean>(false)

    const router = useRouter()
    const params = new URLSearchParams(useSearchParams());

    const [baseParams, setBaseParams] = React.useState<BaseParams>({ location: null, startDate: null, numAdults: 2, children: [] })
    const baseParamsVariable = new Variable(baseParams, setBaseParams)

    useEffect(() => {
        if (savedBaseParams) {
            setBaseParams(savedBaseParams)
        } else {
            const paramLocation: string | null = params.get('location')
            const paramStartDate: Dayjs | null = dayjs(params.get('startDate') || new Date())
            const paramNumAdults: number = parseInt(params.get('numAdults') || '2')
            const paramChildren: number[] = params.get('children')?.split(',').map(Number) || []
            const newBaseParams: BaseParams = { location: paramLocation, startDate: paramStartDate, numAdults: paramNumAdults, children: paramChildren }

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
        params.set('startDate', baseParams.startDate.format('DD.MM.YYYY'))
        params.set('numAdults', baseParams.numAdults.toString())
        params.set('children', baseParams.children.join(','))
        params.set('offer', type)

        savedBaseParams = baseParams

        router.push(`/pages/search-results?${params.toString()}`)
    }

    return (
        <div className='relative'>
            <div className='sm:h-[68px] flex-row sm:flex rounded-3xl bg-white z-50 shadow items-center'>
                <div className='sm:w-44 h-full rounded-3xl hover:bg-secondary p-1'>
                    <Location baseParams={baseParamsVariable} />
                </div>
                <div className='sm:w-48 h-full rounded-3xl hover:bg-secondary p-1'>
                    <StartDatePicker baseParams={baseParamsVariable} />
                </div>
                <div className='sm:w-16 h-full rounded-3xl hover:bg-secondary'>
                    <People baseParams={baseParamsVariable} />
                </div>
                <div className='sm:w-16 h-full p-0.5'>
                    <Button
                        onClick={() => handleSubmit('STANDARD')}
                        className='w-full h-12 sm:h-full rounded-[26px]'
                    >
                        <SearchIcon />
                    </Button>
                </div>
            </div>
            <div className='absolute w-[85%] sm:w-[50%] top-full md:top-0 grid grid-cols-2 left-1/2 md:-translate-y-full -translate-x-1/2 text-sm'>
                <Button className='rounded-none rounded-bl-3xl md:rounded-bl-none md:rounded-tl-3xl hover:translate-y-[1px] md:hover:-translate-y-[1px] transition-transform duration-100 ease-linear'
                    onClick={() => handleSubmit('FIRST_MINUTE')}>
                    First Minute
                </Button>
                <Button className='rounded-none rounded-br-3xl md:rounded-br-none md:rounded-tr-3xl hover:translate-y-[1px] md:hover:-translate-y-[1px] transition-transform duration-100 ease-linear'
                    onClick={() => handleSubmit('LAST_MINUTE')}>
                    Last Minute
                </Button>
            </div>
            {alert && <Alert message='Unesite lokaciju i datum u budućnosti!' onClose={() => setAlert(false)} />}
        </div>
    );
}

function Location({ baseParams }: { baseParams: Variable<BaseParams> }) {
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
        />
    );
}

function StartDatePicker({ baseParams }: { baseParams: Variable<BaseParams> }) {
    const [showTooltip, setShowTooltip] = useState(false);
    return (
        <div className='relative'
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
        >
            <DatePicker date={new Variable(baseParams.get.startDate, (value: Dayjs | null) => baseParams.set({ ...baseParams.get, startDate: value }))} label='Najraniji datum polaska' />
            {showTooltip && (
                <div className='absolute w-full mt-1 left-1/2 -translate-x-1/2 border bg-white px-3 py-2 rounded-lg shadow z-50 text-sm text-center'>
                    Prikazujemo putovanja 2 meseca unapred
                </div>
            )}
        </div>
    )
}

function People({ baseParams }: { baseParams: Variable<BaseParams> }) {
    const ages: SelectOption<number>[] = Array.from({ length: 15 }, (_, index) => new SelectOption(index, index.toString()))
    const [numChildren, setNumChildren] = useState<number>(baseParams.get.children.length)
    const [isOpen, setIsOpen] = useState<boolean>(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [])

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
        <div className='relative h-full w-full' ref={dropdownRef}>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className='h-full w-full flex items-center justify-center gap-1 px-3 py-2'
            >
                <div className='mt-1 text-lg'>{baseParams.get.numAdults + numChildren}</div>
                <HailIcon className='text-primary' />
            </button>
            {isOpen &&
                <div className='w-fit absolute left-1/2 -translate-x-1/2 shadow mt-0.5 z-50 rounded bg-white p-4 border space-y-2'>
                    <div className='flex items-center gap-3'>
                        <div className='w-16'> Odrasli:</div>
                        <IconButton onClick={() => changeNumAdults(baseParams.get.numAdults - 1)}>
                            <RemoveIcon />
                        </IconButton>
                        <div>{baseParams.get.numAdults}</div>
                        <IconButton onClick={() => changeNumAdults(baseParams.get.numAdults + 1)}>
                            <AddIcon />
                        </IconButton>
                    </div>
                    <div className='flex items-center gap-3'>
                        <div className='w-16'>Deca:</div>
                        <IconButton onClick={() => changeNumChildren(numChildren - 1)}>
                            <RemoveIcon />
                        </IconButton>
                        <div>{numChildren}</div>
                        <IconButton onClick={() => changeNumChildren(numChildren + 1)}>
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

function IconButton({ children, onClick }: { children: React.ReactNode, onClick: () => void }) {
    return (
        <button className='text-primary rounded-full hover:bg-gray-100 p-1' onClick={onClick}>
            {children}
        </button>
    )
}
