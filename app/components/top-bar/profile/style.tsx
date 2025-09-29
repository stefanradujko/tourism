'use client'

import { logout } from '@/app/api/actions/auth'
import { handleClickOutside } from '@/app/lib/utils'
import { Role } from '@prisma/client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { MovingUnderline } from '@/app/components/ui/underline'
import DropdownMenu from '@/app/components/ui/dropdown-menu'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import { OverridableComponent } from '@mui/material/OverridableComponent'
import { SvgIconTypeMap } from '@mui/material'
import React from 'react'

export default function Style({ role }: { role: Role }) {
    const [isOpen, setIsOpen] = useState(false)
    const [numReservations, setNumReservations] = useState<number>(0)
    const [loadingHref, setLoadingHref] = useState<string | null>(null)

    const dropdownRef = useRef<HTMLDivElement>(null)

    const pathname = usePathname()

    const signOut = async () => {
        await logout()
    }

    const handleItemClick = (href: string) => {
        if (pathname == href) {
            setIsOpen(false)
            return
        }
        setLoadingHref(href)
        setIsOpen(false)
    }


    useEffect(() => {
        // Reset loading state when navigation completes
        setLoadingHref(null)

        const fetchNumReservations = async () => {
            const response = await fetch('/api/num-reservations')
            if (!response.ok) {
                throw new Error(response.statusText)
            }
            setNumReservations(await response.json())
        }
        fetchNumReservations()
    }, [pathname])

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
                    Profil
                    <MovingUnderline />
                    {numReservations > 0 && <NotificationBanner numReservations={numReservations} />}
                </span>
            </button>
            <DropdownMenu className='left-1/2 -translate-x-1/2' isOpen={isOpen} items={[
                <Item key='reservations' href='/pages/reservations' icon={ReceiptLongIcon} text='Rezervacije' onClick={handleItemClick} isLoading={loadingHref === '/pages/reservations'} />,
                role == Role.VENDOR && (
                    <Item key='manage-posts' href='/pages/manage-posts' icon={AutoStoriesIcon} text='Aranžmani' onClick={handleItemClick} isLoading={loadingHref === '/pages/manage-posts'} />
                ),
                <SignOutItem key='sign-out' onClick={signOut} isLoading={false} />,
            ]} />
        </div>
    )
}

function NotificationBanner({ numReservations }: { numReservations: number }) {
    return (
        <div className='absolute -top-4 -right-7 bg-primary text-white w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold animate-bounce group-hover/topbar:bg-white group-hover/topbar:text-primary transition-colors duration-300 ease-in shadow pt-[3px]' style={{ animationDuration: '1s' }}>
            {numReservations}
        </div>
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

function SignOutItem({ onClick, isLoading }: { onClick: () => void, isLoading: boolean }) {
    return (
        <button
            className={`h-full w-full px-6 flex flex-col text-center items-center justify-center gap-3 relative ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={onClick}
        >
            {isLoading && (
                <div className='absolute inset-0 flex items-center justify-center'>
                    <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-primary'></div>
                </div>
            )}
            {React.createElement(MeetingRoomIcon, { className: `text-primary ${isLoading ? 'opacity-30' : ''}`, fontSize: 'large' })}
            <span className={`${isLoading ? 'opacity-30' : ''}`}>Odjavi Se</span>
        </button>
    )
}