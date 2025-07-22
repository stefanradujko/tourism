'use client'

import BusinessIcon from '@mui/icons-material/Business'
import { handleClickOutside } from '@/app/lib/utils'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import MenuIcon from '@mui/icons-material/Menu'
import { MovingUnderline } from '@/app/components/ui/underline'
import DropdownMenu from '@/app/components/ui/dropdown-menu'
import BeachAccessIcon from '@mui/icons-material/BeachAccess'
import { OverridableComponent } from '@mui/material/OverridableComponent'
import { SvgIconTypeMap } from '@mui/material'
import React from 'react'

export default function Dropdown() {
    const [showAgencies, setShowAgencies] = useState(false)
    const [isOpen, setIsOpen] = useState(false)

    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setIsOpen(false))
    }, [])

    useEffect(() => {
        function checkXL() {
            setShowAgencies(window.innerWidth < 1280);
        }
        checkXL();
        window.addEventListener('resize', checkXL)
        return () => window.removeEventListener('resize', checkXL)
    }, [])

    return (
        <div className='group h-full' ref={dropdownRef}>
            <button
                className='h-full w-full flex items-center justify-center drop-shadow cursor-pointer'
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className='xl:hidden'><MenuIcon fontSize='large' /></span>
                <span className='hidden xl:block relative'>
                    Ponude
                    <MovingUnderline />
                </span>
            </button>
            <DropdownMenu isOpen={isOpen} className='left-0 text-foreground font-medium text-base rounded-t-none sm:rounded-tr' items={[
                <Item key='summer' href='/pages/offers/summer' icon={BeachAccessIcon} text='Letovanje 2025.' />,
                showAgencies && <Item key='agencies' href='/pages/agencies' icon={BusinessIcon} text='Agencije' />,
            ]} />
        </div >
    )
}

function Item({ href, icon, text, className }: { href: string, icon: OverridableComponent<SvgIconTypeMap<unknown, 'svg'>>, text: string, className?: string }) {
    return (
        <Link href={href} className={`h-full w-full px-6 flex flex-col text-center items-center justify-center gap-3 ${className}`}>
            {React.createElement(icon, { className: 'text-primary', fontSize: 'large' })}
            <span>{text}</span>
        </Link>
    )
}