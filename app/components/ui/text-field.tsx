'use client'

import { useState, useEffect } from 'react'

export default function TextField<T extends string | number>({
    id,
    name,
    autoComplete,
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
    paddingX = '5',
    paddingY = '4',
}: {
    id?: string,
    name?: string,
    autoComplete?: string,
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
    paddingX?: string,
    paddingY?: string,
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
            {label && !disabled && <span className='absolute right-5 top-1/2 -translate-y-1/2 text-icon'>{label}</span>}
            <input
                id={id}
                name={name}
                autoComplete={autoComplete}
                value={disabled ? '-' : localValue}
                className={`w-full bg-white shadow rounded px-${paddingX} py-${paddingY} ${disabled ? 'bg-secondary' : 'hover:shadow-hover transition-all duration-200'} ${isError ? 'border-red-500 hover:border-red-500 focus:border-red-500' : ''} ${className}`}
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