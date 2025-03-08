import { useState, useEffect, useRef } from "react";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { Variable } from "@/app/lib/utils";
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

export default function NumDays({ numDaysOptions, numDays }: { numDaysOptions: string[], numDays: Variable<string> }) {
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

    const handleSelect = (value: string): void => {
        numDays.set(value);
        setIsOpen(false);
    }

    return (
        <div className="relative w-full text-gray-800" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full py-3 px-4 bg-white border border-stone-200 rounded-lg hover:border-primary 
                    hover:shadow-lg hover:text-primary transition-all duration-100 flex items-center justify-between"
            >
                {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                {numDays.get}
                <CalendarMonthIcon sx={{ width: "40px" }} />
            </button>

            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-stone-200 rounded-lg shadow-lg">
                    {numDaysOptions.map((option: string) => (
                        <button
                            key={option}
                            onClick={() => handleSelect(option)}
                            className={`w-full px-4 py-2 flex items-center justify-center hover:bg-gray-50 
                                first:rounded-t-lg last:rounded-b-lg
                                ${numDays.get == option ? 'bg-pink-50 hover:bg-pink-100' : ''}`}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}