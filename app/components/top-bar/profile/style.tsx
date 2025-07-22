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

    const dropDropdownCSS = 'h-full w-full px-6 flex flex-col text-center items-center justify-center gap-3'

    return (
        <div className='group h-full' ref={dropdownRef}>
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
            <DropdownMenu className='right-0 text-foreground font-medium text-base rounded-tr-none' isOpen={isOpen} items={[
                <Link key='reservations' href='/pages/reservations' className={dropDropdownCSS}>
                    <ReceiptLongIcon className='text-primary' fontSize='large' />
                    <span> Rezervacije </span>
                </Link>,
                role == Role.VENDOR && (
                    <Link key='manage-posts' href='/pages/manage-posts' className={dropDropdownCSS}>
                        <AutoStoriesIcon className='text-primary' fontSize='large' />
                        <span> Aranžmani </span>
                    </Link>
                ),
                <button key='sign-out' onClick={signOut} className={dropDropdownCSS}>
                    <MeetingRoomIcon className='text-primary' fontSize='large' />
                    <span> Odjavi Se </span>
                </button>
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
