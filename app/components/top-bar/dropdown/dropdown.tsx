'use client'

import CelebrationIcon from '@mui/icons-material/Celebration'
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
import { usePathname } from 'next/navigation'

export default function Dropdown() {
    const [isOpen, setIsOpen] = useState(false)
    const [loadingHref, setLoadingHref] = useState<string | null>(null)

    const pathname = usePathname()

    const dropdownRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setIsOpen(false))
    }, [])

    // Reset loading state when navigation completes
    useEffect(() => {
        setLoadingHref(null)
    }, [pathname])

    const handleItemClick = (href: string) => {
        if (pathname == href) {
            setIsOpen(false)
            return
        }
        setLoadingHref(href)
        setIsOpen(false)
    }

    const items = [
        { href: '/pages/offers/new-year', icon: CelebrationIcon, text: 'Nova Godina' },
        { href: '/pages/offers/winter', icon: DownhillSkiingIcon, text: 'Zimovanje' },
        { href: '/pages/offers/summer', icon: BeachAccessIcon, text: 'Letovanje' },
        { href: '/pages/offers/europe', icon: AccountBalanceIcon, text: 'Evropa' },
        { href: '/pages/offers/world-wide', icon: PublicIcon, text: 'Daleka Putovanja' },
        { href: '/pages/offers/cruise', icon: SailingIcon, text: 'Krstarenje' },
    ]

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
            <DropdownMenu isOpen={isOpen} className='left-1/2 -translate-x-1/2' items={items.map((item, i) => (
                <Item key={i} href={item.href} icon={item.icon} text={item.text} onClick={handleItemClick} isLoading={loadingHref == item.href} />
            ))} />
        </div >
    )
}

function Item({ href, icon, text, className, onClick, isLoading, }: { href: string, icon: OverridableComponent<SvgIconTypeMap<unknown, 'svg'>>, text: string, className?: string, onClick: (href: string) => void, isLoading: boolean, }) {
    return (
        <Link
            href={href}
            className={`h-full w-full px-6 flex flex-col text-center items-center justify-center gap-3 relative ${className} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => onClick(href)}
        >
            {isLoading && (
                <div className='absolute inset-0 flex items-center justify-center'>
                    <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-primary'></div>
                </div>
            )}
            {React.createElement(icon, { className: `text-primary ${isLoading ? 'opacity-30' : ''}`, fontSize: 'large' })}
            <span className={`${isLoading ? 'opacity-30' : ''}`}>{text}</span>
        </Link>
    )
}