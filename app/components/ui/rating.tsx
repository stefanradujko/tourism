'use client'

import { Rating as MuiRating } from '@mui/material'
import { useState } from 'react'

export default function Rating({
    value,
    onChange,
    size = 'large',
    className,
    ariaLabel = 'Broj zvezdica',
    label = false,
    readOnly = false,
    itemProp,
}: {
    value: number,
    onChange?: (value: number | null) => void,
    size?: 'small' | 'medium' | 'large',
    className?: string,
    ariaLabel?: string,
    label?: boolean,
    readOnly?: boolean,
    itemProp?: string,
}) {
    const [localValue, setLocalValue] = useState<number>(value)

    const handleChange = (value: number | null) => {
        if (value == null) return
        setLocalValue(value)
        onChange?.(value)
    }

    const starLabels: { [index: number]: string } = {
        1: '1+',
        2: '2+',
        3: '3+',
        4: '4+',
        5: '5',
    }
    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <MuiRating
                value={localValue}
                onChange={(event, value) => handleChange(value)}
                size={size}
                aria-label={ariaLabel}
                readOnly={readOnly}
                itemProp={itemProp}
            />
            {label && <span className='w-9 h-9 bg-secondary border border-zinc-100 shadow-sm rounded-full flex items-center justify-center font-semibold text-base'>
                {starLabels[localValue]}
            </span>}
        </div>
    )
}