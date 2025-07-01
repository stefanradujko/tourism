'use client'

import { useState, useEffect } from 'react'

export default function TextField<T extends string | number>({
    type = 'text',
    onChange,
    value,
    label,
    onFocus,
    onBlur,
    placeholder,
    isError,
    disabled = false,
    className,
    ariaLabel,
}: {
    type?: 'text' | 'number',
    onChange: (value: T) => void,
    value: T,
    label?: string,
    onFocus?: () => void,
    onBlur?: () => void,
    placeholder?: string,
    isError?: boolean,
    disabled?: boolean,
    className?: string,
    ariaLabel?: string,
}) {
    const isValidNumber = (str: string) => /^\d+$/.test(str)

    const [localValue, setLocalValue] = useState<T>(value)

    useEffect(() => {
        setLocalValue(value)
    }, [value])

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = event.target.value
        if (type == 'number') {
            if (inputValue == '') {
                onChange(0 as T)
                setLocalValue(0 as T)
            } else if (isValidNumber(inputValue)) {
                setLocalValue(parseInt(inputValue) as T)
                onChange(parseInt(inputValue) as T)
            }
        } else {
            setLocalValue(inputValue as T)
            onChange(inputValue as T)
        }
    }

    return (
        <div className='relative'>
            {label && !disabled && <span className='absolute right-4 top-1/2 -translate-y-1/2 text-faint'>{label}</span>}
            <input
                value={disabled ? '-' : localValue}
                className={`w-full bg-transparent shadow border rounded px-4 py-3 ${disabled ? 'bg-secondary' : 'hover:shadow-hover hover:border-primary transition-all duration-200 focus:border-primary'} ${isError ? 'border-red-500 hover:border-red-500 focus:border-red-500' : ''} ${className}`}
                placeholder={placeholder}
                onChange={handleChange}
                disabled={disabled}
                onFocus={onFocus}
                onBlur={onBlur}
                role='textbox'
                aria-invalid={isError ? 'true' : 'false'}
                aria-label={ariaLabel}
            />
        </div>
    )
}