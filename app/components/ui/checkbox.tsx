import { CheckboxOption } from '@/app/lib/utils'
import CheckIcon from '@mui/icons-material/Check'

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
    return (
        <label htmlFor={id || option.label} className={`w-full p-3 border rounded ${disabled ? '' : 'cursor-pointer shadow hover:shadow-hover hover:border-primary hover:text-primary transition-colors'} flex items-center ${option.label && option.icon ? 'justify-between' : 'justify-center'} ${className}`}>
            <div>
                <input
                    id={id || option.label}
                    type='checkbox'
                    checked={option.value.get}
                    onChange={(e) => option.value.set(e.target.checked)}
                    className='peer sr-only'
                    aria-checked={option.value.get}
                    disabled={disabled}
                />
                <div className={`w-5 h-5 border rounded-sm ${disabled ? '' : 'peer-checked:border-primary peer-checked:bg-primary peer-hover:border-primary transition-colors'} text-white flex items-center justify-center`}>
                    <CheckIcon fontSize='small' className={`${disabled ? option.value.get ? 'bg-secondary' : 'bg-secondary text-secondary' : ''}`} />
                </div>
            </div>
            {option.label}
            <span aria-hidden='true'>{option.icon}</span>
        </label>
    )
}
