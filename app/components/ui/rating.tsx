'use client'

import { Rating as MuiRating } from '@mui/material'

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
    const starLabels: { [index: number]: string } = {
        1: '1+',
        2: '2+',
        3: '3+',
        4: '4+',
        5: '5',
    }
    return (
        <div className={`flex items-center gap-3 font-semibold text-lg ${className}`}>
            <MuiRating
                value={value}
                onChange={onChange ? (_event, value) => onChange(value) : undefined}
                size={size}
                aria-label={ariaLabel}
                readOnly={readOnly}
                itemProp={itemProp}
            />
            {label && <span className='pt-1'>{starLabels[value]}</span>}
        </div>
    )
}