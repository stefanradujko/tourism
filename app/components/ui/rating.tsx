import { Rating as MuiRating } from "@mui/material"

export default function Rating({ value, onChange, className, ariaLabel, readOnly = false, label = true, itemProp }: { value: number, onChange?: (value: number | null) => void, className?: string, ariaLabel?: string, readOnly?: boolean, label?: boolean, itemProp?: string }) {
    const starLabels: { [index: number]: string } = {
        1: '1+',
        2: '2+',
        3: '3+',
        4: '4+',
        5: '5',
    }
    return (
        <div className={`flex justify-center items-center gap-3 font-semibold text-lg ${className}`}>
            <MuiRating
                value={value}
                onChange={onChange ? (_event, value) => onChange(value) : undefined}
                size='large'
                aria-label={ariaLabel}
                readOnly={readOnly}
                itemProp={itemProp}
            />
            {label && <span className='pt-1'>{starLabels[value]}</span>}
        </div>
    );
}