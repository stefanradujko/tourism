import { CheckboxOption } from '@/app/lib/utils'
import CheckIcon from '@mui/icons-material/Check'

export default function Checkbox({
    option,
}: {
    option: CheckboxOption,
}) {
    return (
        <label htmlFor={option.label} className='w-full border rounded shadow hover:shadow-hover hover:border-primary hover:text-primary transition-colors flex justify-between items-center cursor-pointer p-3'>
            <div>
                <input
                    id={option.label}
                    type='checkbox'
                    checked={option.value.get}
                    onChange={(e) => option.value.set(e.target.checked)}
                    className='peer sr-only'
                    aria-checked={option.value.get}
                />
                <div className='w-5 h-5 border-2 border-border rounded-sm peer-checked:border-primary peer-checked:bg-primary hover:border-primary text-white flex items-center justify-center'>
                    <CheckIcon fontSize='small' />
                </div>
            </div>
            {option.label}
            <span aria-hidden='true'>{option.icon}</span>
        </label>
    );
}
