'use client'

import { logout } from '@/app/api/actions/auth'
import { handleClickOutside } from '@/app/lib/utils'
import { Role } from '@prisma/client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { MovingUnderline } from '@/app/components/ui/underline'

export default function Style({ role }: { role: Role }) {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const [numReservations, setNumReservations] = useState<number>(0)
    const pathname = usePathname()
    const signOut = async () => {
        await logout()
    }

    useEffect(() => {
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
        <div className='relative group h-full' ref={dropdownRef}>
            <button
                className='h-full w-full flex items-center justify-center drop-shadow cursor-pointer'
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className='relative'>
                    Profil
                    <MovingUnderline />
                    {numReservations > 0 && <NotificationBanner numReservations={numReservations} />}
                </span>
            </button>
            <SlidingButton direction='right' className='top-full' isOpen={isOpen}>
                <Link href='/pages/reservations' className='w-full h-full bg-white text-primary hover:bg-primary hover:text-white transition-colors duration-150 ease-in-out text-lg flex items-center justify-center font-bold'>
                    Rezervacije
                </Link>
            </SlidingButton>
            {role == Role.VENDOR && (
                <SlidingButton direction='left' className='-bottom-32' isOpen={isOpen}>
                    <Link href='/pages/manage-posts' className='w-full h-full bg-white text-primary hover:bg-primary hover:text-white transition-colors duration-150 ease-in-out text-lg flex items-center justify-center font-bold'>
                        Ponude
                    </Link>
                </SlidingButton>
            )}
            <SlidingButton direction={role == Role.VENDOR ? 'right' : 'left'} className={`${role == Role.VENDOR ? '-bottom-48' : '-bottom-32'}`} isOpen={isOpen}>
                <button onClick={signOut} className='w-full h-full bg-white text-primary hover:bg-primary hover:text-white transition-colors duration-150 ease-in-out text-lg flex items-center justify-center font-bold'>
                    Logout
                </button>
            </SlidingButton>
        </div>
    )
}

function SlidingButton({ children, direction, className, isOpen }: { children: React.ReactNode, direction: 'left' | 'right', className?: string, isOpen: boolean }) {
    return (
        <div className={`md:group-hover:block absolute right-0 w-44 h-16 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500 z-50 ${direction == 'left' ? 'animate-slide-left' : 'animate-slide-right'} ${className} ${isOpen ? 'block' : 'hidden'}`}>
            {children}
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
