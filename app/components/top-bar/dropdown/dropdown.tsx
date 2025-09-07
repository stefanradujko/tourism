'use client'

import PublicIcon from '@mui/icons-material/Public'
import SailingIcon from '@mui/icons-material/Sailing'
import DownhillSkiingIcon from '@mui/icons-material/DownhillSkiing'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import { handleClickOutside } from '@/app/lib/utils'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { MovingUnderline } from '@/app/components/ui/underline'
import DropdownMenu from '@/app/components/ui/dropdown-menu'
import BeachAccessIcon from '@mui/icons-material/BeachAccess'
import { OverridableComponent } from '@mui/material/OverridableComponent'
import { SvgIconTypeMap } from '@mui/material'
import React from 'react'

export default function Dropdown() {
    const [isOpen, setIsOpen] = useState(false)

    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setIsOpen(false))
    }, [])

    return (
        <div className='group h-full relative' ref={dropdownRef}>
            <button
                className='h-full w-full flex items-center justify-center cursor-pointer'
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className='relative'>
                    Ponude
                    <MovingUnderline />
                </span>
            </button>
            <DropdownMenu isOpen={isOpen} className='left-1/2 -translate-x-1/2' items={[
                <Item key='summer' href='/pages/offers/summer' icon={BeachAccessIcon} text='Letovanje' />,
                <Item key='winter' href='/pages/offers/winter' icon={DownhillSkiingIcon} text='Zimovanje' />,
                <Item key='europe' href='/pages/offers/europe' icon={AccountBalanceIcon} text='Evropa' />,
                <Item key='world-wide' href='/pages/offers/world-wide' icon={PublicIcon} text='Daleka Putovanja' />,
                <Item key='cruise' href='/pages/offers/cruise' icon={SailingIcon} text='Krstarenje' />,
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