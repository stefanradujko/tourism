import { CheckboxOption } from '@/app/lib/utils'
import CheckIcon from '@mui/icons-material/Check'
import { ChangeEvent, useState } from 'react'

export default function Checkbox({
    id,
    option,
    disabled = false,
    className,
    paddingX = '6',
    paddingY = '5'
}: {
    id?: string,
    option: CheckboxOption,
    disabled?: boolean,
    className?: string,
    paddingX?: string,
    paddingY?: string
}) {
    const [checked, setChecked] = useState(option.value.get)

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setChecked(e.target.checked)
        option.value.set(e.target.checked)
    }

    return (
        <label htmlFor={id || option.label} className={`bg-white w-full py-${paddingY} px-${paddingX} rounded ${disabled ? '' : 'cursor-pointer shadow hover:shadow-hover transition-all duration-200'} flex items-center gap-2 ${option.label && option.icon ? 'justify-between' : 'justify-center'} ${className}`}>
            <div>
                <input
                    id={id || option.label}
                    type='checkbox'
                    checked={checked}
                    onChange={handleChange}
                    className='peer sr-only'
                    aria-checked={checked}
                    disabled={disabled}
                />
                <div className={`border rounded-md ${disabled ? 'border-border-faint' : 'peer-checked:border-primary peer-checked:bg-primary-gradient hover:border-primary transition-colors'} text-white flex items-center justify-center overflow-hidden`}>
                    <CheckIcon fontSize='small' className={`${disabled ? option.value.get ? 'bg-secondary' : 'bg-secondary text-secondary' : ''}`} />
                </div>
            </div>
            {option.label && <span className='flex-1 flex flex-col items-center text-center min-w-0'>{option.label}</span>}
            {option.icon && <span aria-hidden='true' className='text-icon'>{option.icon}</span>}
        </label>
    )
}
