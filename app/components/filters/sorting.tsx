"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PaymentIcon from '@mui/icons-material/Payment';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import { SelectOptions } from "@/app/lib/utils";
import { useEffect, useRef, useState } from "react";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

export default function Sorting() {
    const sortingOptions: SelectOptions[] = [
        {
            value: "date",
            label: "Datumu",
            icon: <EventAvailableIcon />
        },
        {
            value: "price",
            label: "Ceni",
            icon: <PaymentIcon />
        },
        {
            value: "numStars",
            label: "Broju zvezdica",
            icon: <StarHalfIcon />
        },
    ]

    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [selectedOption, setSelectedOption] = useState<SelectOptions>(sortingOptions[0]);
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

    const handleSort = (value: SelectOptions): void => {
        setSelectedOption(value);
        setIsOpen(false);
        params.set("sortBy", value.value)
        replace(`${pathname}?${params.toString()}`)
    }

    return (
        <div className="relative w-full text-gray-800" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full py-3 px-4 bg-white border border-stone-200 rounded-lg hover:border-primary 
                    hover:shadow-lg hover:text-primary transition-all duration-100 flex items-center justify-between"
            >
                {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                {selectedOption.label}
                {selectedOption.icon}
            </button>

            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-stone-200 rounded-lg shadow-lg">
                    {sortingOptions.map((option: SelectOptions) => (
                        <button
                            key={option.value}
                            onClick={() => handleSort(option)}
                            className={`w-full px-4 py-2 flex items-center justify-between hover:bg-gray-50 
                                first:rounded-t-lg last:rounded-b-lg
                                ${selectedOption.value == option.value ? 'bg-pink-50 hover:bg-pink-100' : ''}`}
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