import { CheckboxOption } from '@/app/lib/utils'
import CheckIcon from '@mui/icons-material/Check'
import { ChangeEvent, useState } from 'react'

export default function Checkbox({
    id,
    option,
    disabled = false,
    className
}: {
    id?: string,
    option: CheckboxOption,
    disabled?: boolean,
    className?: string
}) {
    const [checked, setChecked] = useState(option.value.get)

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setChecked(e.target.checked)
        option.value.set(e.target.checked)
    }

    return (
        <label htmlFor={id || option.label} className={`w-full p-3 px-4 border rounded ${disabled ? '' : 'cursor-pointer shadow hover:shadow-hover hover:border-primary hover:text-primary transition-all duration-200'} flex items-center ${option.label && option.icon ? 'justify-between' : 'justify-center'} ${className}`}>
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
                <div className={`w-5 h-5 border rounded-sm ${disabled ? '' : 'peer-checked:border-primary peer-checked:bg-primary-gradient peer-hover:border-primary transition-colors'} text-white flex items-center justify-center`}>
                    <CheckIcon fontSize='small' className={`${disabled ? option.value.get ? 'bg-secondary' : 'bg-secondary text-secondary' : ''}`} />
                </div>
            </div>
            <span className='flex-1 flex flex-col items-center text-center min-w-0'>{option.label}</span>
            <span aria-hidden='true'>{option.icon}</span>
        </label>
    )
}
