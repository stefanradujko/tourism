import { CheckboxOption } from '../../lib/utils';
import CheckIcon from '@mui/icons-material/Check';

export default function Checkbox({ option }: { option: CheckboxOption }) {
    return (
        <label className='w-full border rounded shadow hover:shadow-hover hover:border-primary hover:text-primary transition-colors flex justify-between items-center cursor-pointer p-3'>
            <div>
                <input
                    type='checkbox'
                    checked={option.value.get}
                    onChange={(e) => option.value.set(e.target.checked)}
                    className='peer sr-only'
                />
                <div className='w-5 h-5 border-2 border-border rounded-sm peer-checked:border-primary peer-checked:bg-primary hover:border-primary text-white flex items-center justify-center'>
                    <CheckIcon fontSize='small' />
                </div>
            </div>
            {option.label}
            {option.icon}
        </label>
    );
}
