import { useState, useEffect, useRef } from "react";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { Variable } from "@/app/lib/utils";
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

export default function Agencies({ agencyOptions, agency }: { agencyOptions: { name: string, logoUrl: string }[], agency: Variable<{ name: string, logoUrl: string }> }) {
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

    const handleSelect = (value: { name: string, logoUrl: string }): void => {
        agency.set(value);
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
                {agency.get.name}
                {agency.get.logoUrl && <img src={"/" + agency.get?.logoUrl} alt={agency.get?.name} className="h-6" />}
            </button>

            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-stone-200 rounded-lg shadow-lg">
                    {agencyOptions.map((option: { name: string, logoUrl: string }) => (
                        <button
                            key={option.name}
                            onClick={() => handleSelect(option)}
                            className={`w-full px-4 py-2 flex items-center justify-between hover:bg-gray-50 
                                first:rounded-t-lg last:rounded-b-lg
                                ${agency.get.name == option.name ? 'bg-pink-50 hover:bg-pink-100' : ''}`}
                        >
                            {option.name}
                            {option.logoUrl && <img src={"/" + option.logoUrl} alt={option.name} className="h-6" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}