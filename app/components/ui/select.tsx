import { useState, useEffect, useRef } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { SelectOption, Variable } from '@/app/lib/utils';

export default function Select<T extends string | number>({ options, selectedOption, selectedIcon, paddingX = '4', paddingY = '3' }: { options: SelectOption<T>[], selectedOption: Variable<T>, selectedIcon?: React.ReactNode, paddingX?: string, paddingY?: string }) {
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

    const handleSelect = (value: SelectOption<T>): void => {
        selectedOption.set(value.value);
        setIsOpen(false);
    }

    return (
        <div className='relative w-full' ref={dropdownRef}>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full border rounded shadow hover:shadow-hover hover:border-primary hover:text-primary transition-colors flex items-center justify-between px-${paddingX} py-${paddingY}`}
            >
                {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                {options.find((option) => option.value == selectedOption.get)?.label}
                {selectedIcon || options.find((option) => option.value == selectedOption.get)?.icon || <div className="w-6" />}
            </button>

            {isOpen && (
                <div className='absolute z-50 w-full mt-1 bg-white border rounded shadow max-h-40 overflow-y-auto'>
                    {options.map((option: SelectOption<T>) => (
                        <button
                            type='button'
                            key={option.value.toString()}
                            onClick={() => handleSelect(option)}
                            className={`w-full px-4 py-3 flex items-center justify-center first:rounded-t last:rounded-b 
                                ${selectedOption.get == option.value ? 'bg-pink-50 hover:bg-pink-100' : 'hover:bg-zinc-50'}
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
