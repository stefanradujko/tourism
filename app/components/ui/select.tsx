import { useState, useEffect, useRef } from "react";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { SelectOption, Variable } from "@/app/lib/utils";

export default function Select({ options, selectedOption, selectedIcon }: { options: SelectOption[], selectedOption: Variable<string>, selectedIcon?: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [])

    const handleSelect = (value: SelectOption): void => {
        selectedOption.set(value.value);
        setIsOpen(false);
    }

    return (
        <div className='relative w-full' ref={dropdownRef}>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className='w-full py-3 px-4 bg-white card hover:text-primary transition-colors flex items-center justify-between'
            >
                {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                {options.find((option) => option.value == selectedOption.get)?.label}
                {selectedIcon || options.find((option) => option.value == selectedOption.get)?.icon || <div className="w-6" />}
            </button>

            {isOpen && (
                <div className='absolute z-10 w-full mt-1 bg-white border rounded shadow'>
                    {options.map((option: SelectOption) => (
                        <button
                            type='button'
                            key={option.value}
                            onClick={() => handleSelect(option)}
                            className={`w-full px-4 py-3 flex items-center justify-center hover:bg-zinc-50 first:rounded-t last:rounded-b 
                                ${selectedOption.get == option.value && 'bg-pink-50 hover:bg-pink-100'}
                                ${option.icon && 'justify-between'}`}
                        >
                            {option.label}
                            {option.icon}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
