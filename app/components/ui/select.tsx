import { useState, useEffect, useRef } from "react";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { SelectOptions, Variable } from "@/app/lib/utils";
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

export default function Select({ options, selectedOption }: { options: SelectOptions[], selectedOption: Variable<string> }) {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (value: SelectOptions): void => {
        selectedOption.set(value.value);
        setIsOpen(false);
    }

    return (
        <div className="relative w-full text-gray-800" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full py-2 px-4 bg-white border border-stone-200 rounded-lg hover:border-primary 
                    hover:shadow-md hover:text-primary transition-all duration-100 flex items-center justify-between"
            >
                {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                {selectedOption.get}
                {/* <CalendarMonthIcon sx={{ width: "40px" }} /> */}
                {/* {selectedOption.get.icon} */}
            </button>

            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-stone-200 rounded-lg shadow-lg">
                    {options.map((option: SelectOptions) => (
                        <button
                            type="button"
                            key={option.value}
                            onClick={() => handleSelect(option)}
                            className={`w-full px-4 py-3 flex items-center justify-center hover:bg-gray-50 
                                first:rounded-t-lg last:rounded-b-lg
                                ${selectedOption.get == option.value ? 'bg-pink-50 hover:bg-pink-100' : ''}`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
