'use client'

import { useState, useEffect, useRef } from 'react'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import { handleClickOutside, SelectOption, Variable } from '@/app/lib/utils'

export default function Select<T extends string | number>({
    options,
    selectedOption,
    selectedIcon,
    paddingX = '4',
    paddingY = '3',
    ariaLabel,
    disabled = false,
}: {
    options: SelectOption<T>[],
    selectedOption: Variable<T>,
    selectedIcon?: React.ReactNode,
    paddingX?: string,
    paddingY?: string,
    ariaLabel?: string,
    disabled?: boolean,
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
            className='relative w-full cursor-pointer'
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
                className={`w-full border rounded shadow  flex items-center justify-between px-${paddingX} py-${paddingY} ${disabled ? '' : 'hover:shadow-hover hover:border-primary hover:text-primary transition-colors'} `}
                aria-controls='select-listbox'
                disabled={disabled}
            >
                {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon className={disabled ? 'text-secondary' : ''} />}
                {disabled ?
                    '-'
                    :
                    options.find((option) => option.value == localValue)?.label}
                <span aria-hidden='true'>{selectedIcon || options.find((option) => option.value == localValue)?.icon || <div className='w-6' />}</span>
            </button>

            {isOpen && (
                <ul
                    id='select-listbox'
                    role='listbox'
                    className='absolute z-50 w-full mt-1 bg-white border rounded shadow max-h-40 overflow-y-auto'
                >
                    {options.map((option: SelectOption<T>, i) => (
                        <li
                            key={i}
                            role='option'
                            onClick={() => handleSelect(option)}
                            aria-selected={localValue == option.value}
                            className={`text-center w-full px-4 py-3 flex items-center justify-center first:rounded-t last:rounded-b 
                                ${localValue == option.value ? 'bg-pink-50 hover:bg-pink-100' : 'hover:bg-zinc-50'}
                                ${option.icon && 'justify-between'}`}
                        >
                            {option.label}
                            <span aria-hidden='true'>{option.icon}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
