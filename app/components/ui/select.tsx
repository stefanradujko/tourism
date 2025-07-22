'use client'

import { useState, useEffect, useRef } from 'react'
import { handleClickOutside, SelectOption, Variable } from '@/app/lib/utils'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'

export default function Select<T extends string | number>({
    options,
    selectedOption,
    selectedIcon,
    paddingX = '6',
    paddingY = '5',
    ariaLabel,
    disabled = false,
    className,
}: {
    options: SelectOption<T>[],
    selectedOption: Variable<T>,
    selectedIcon?: React.ReactNode,
    paddingX?: string,
    paddingY?: string,
    ariaLabel?: string,
    disabled?: boolean,
    className?: string,
}) {
    const [localValue, setLocalValue] = useState<T>(selectedOption.get)
    const [isOpen, setIsOpen] = useState<boolean>(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setIsOpen(false))
    }, [])

    const handleSelect = (value: SelectOption<T>): void => {
        selectedOption.set(value.value)
        setLocalValue(value.value)
        setIsOpen(false)
    }

    return (
        <div
            className={`relative w-full cursor-pointer ${className}`}
            ref={dropdownRef}
            role='combobox'
            aria-expanded={isOpen}
            aria-haspopup='listbox'
            aria-controls='select-listbox'
            aria-label={ariaLabel}
        >
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full rounded shadow bg-white flex items-center justify-between px-${paddingX} py-${paddingY} ${disabled ? '' : 'hover:shadow-hover transition-all duration-200'} `}
                aria-controls='select-listbox'
                disabled={disabled}
            >
                <span aria-hidden='true' className='text-icon'>
                    {selectedIcon || options.find((option) => option.value == localValue)?.icon || <div className='w-6' />}
                </span>
                <span>
                    {disabled ? '-' : options.find((option) => option.value == localValue)?.label}
                </span>
                <span className='text-icon'>
                    {isOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon className={disabled ? 'text-secondary' : ''} />}
                </span>
            </button>

            {isOpen && (
                <ul
                    id='select-listbox'
                    role='listbox'
                    className='absolute z-50 w-full mt-1 bg-white rounded shadow max-h-52 overflow-y-auto'
                >
                    {options.map((option: SelectOption<T>, i) => (
                        <li
                            key={i}
                            role='option'
                            onClick={() => handleSelect(option)}
                            aria-selected={localValue == option.value}
                            className={`text-center w-full px-6 flex items-center justify-center first:rounded-t last:rounded-b 
                                ${localValue == option.value ? 'bg-pink-50 hover:bg-pink-100' : 'hover:bg-zinc-50'}
                                ${option.icon ? 'justify-between py-4' : 'py-5'}`}
                        >
                            {option.label}
                            <span aria-hidden='true' className='text-icon'>{option.icon}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
