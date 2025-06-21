'use client'

import { handleClickOutside } from '@/app/lib/utils'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import MenuIcon from '@mui/icons-material/Menu'

export default function MobileDropdown() {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setIsOpen(false))
    }, [])

    return (
        <div className='relative group h-full' ref={dropdownRef}>
            <button
                className='h-full w-full flex items-center justify-center drop-shadow group-hover/button:drop-shadow-faint cursor-pointer'
                onClick={() => setIsOpen(!isOpen)}
            >
                <MenuIcon fontSize='large' />
            </button>
            <SlidingButton direction='right' className='top-full' isOpen={isOpen}>
                <Link href='/pages/summer' className='w-full h-full bg-white text-primary hover:bg-primary hover:text-white transition-colors duration-200 ease-in-out text-lg flex items-center justify-center font-bold'>
                    Letovanje
                </Link>
            </SlidingButton>
            <SlidingButton direction='left' className='-bottom-32' isOpen={isOpen}>
                <Link href='/pages/agencies' className='w-full h-full bg-white text-primary hover:bg-primary hover:text-white transition-colors duration-200 ease-in-out text-lg flex items-center justify-center font-bold'>
                    Agencije
                </Link>
            </SlidingButton>
        </div >
    )
}

function SlidingButton({ children, direction, className, isOpen }: { children: React.ReactNode, direction: 'left' | 'right', className?: string, isOpen: boolean }) {
    return (
        <div
            className={`sm:hidden sm:group-hover:block absolute left-1/2 -ml-[5.5rem] w-44 h-16 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-500 z-50 ${direction == 'left' ? 'animate-slide-left' : 'animate-slide-right'} ${className} ${isOpen ? 'block' : 'hidden'}`}
        >
            {children}
        </div>
    )
}