'use client'

import { Role, ReservationStatus } from '@prisma/client'
import { Suspense, useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { cancelReservation, markReservationsAsSeen, updateReservation } from '@/app/api/actions/reservations'
import TimerIcon from '@mui/icons-material/Timer'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import PeopleIcon from '@mui/icons-material/People'
import KingBedIcon from '@mui/icons-material/KingBed'
import BusinessCenterSharpIcon from '@mui/icons-material/BusinessCenterSharp'
import EuroIcon from '@mui/icons-material/Euro'
import { ReservationAggregate, Variable } from '@/app/lib/utils'
import { transportOptions, offerOptions, Option, reservationStatusOptions } from '@/app/lib/options'
import ApproveButton from '@/app/components/ui/approve-button'
import DeclineButton from '@/app/components/ui/decline-button'
import Link from 'next/link'
import AccessTimeFilledRoundedIcon from '@mui/icons-material/AccessTimeFilledRounded'
import ScheduleSendRoundedIcon from '@mui/icons-material/ScheduleSendRounded'
import dayjs from 'dayjs'
import Alert from '@/app/components/ui/alert'
import ConfirmationDialog from '@/app/components/ui/confirmation-dialog'
import FilterButton from '@/app/components/ui/filter-button'
import Paging from '@/app/components/ui/paging'
import Underline from '@/app/components/ui/underline'

function calculateExpirationTime(createdAt: Date): Date {
    const dayOfWeek = createdAt.getDay()

    if (dayOfWeek == 5 || dayOfWeek == 6 || dayOfWeek == 0) { // Friday, Saturday, or Sunday
        // Find the next Monday after creation date
        const daysUntilMonday = dayOfWeek == 0 ? 1 : (8 - dayOfWeek) // Sunday: 1 day, Friday: 3 days, Saturday: 2 days
        const nextMonday = new Date(createdAt)
        nextMonday.setDate(createdAt.getDate() + daysUntilMonday)
        nextMonday.setHours(0, 0, 0, 0) // Set to start of Monday

        // Expire on Tuesday (24 hours after Monday starts)
        return new Date(nextMonday.getTime() + 24 * 60 * 60 * 1000)
    } else {
        // Monday-Thursday: expire after 24 hours
        return new Date(createdAt.getTime() + 24 * 60 * 60 * 1000)
    }
}

function getHoursRemaining(createdAt: Date): number {
    const now = new Date()
    const expirationTime = calculateExpirationTime(createdAt)
    const diffMs = expirationTime.getTime() - now.getTime()
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60))) // Convert to hours and round up
}

export default function Style({ reservations, role, numPages }: { reservations: ReservationAggregate[], role: Role, numPages: number }) {
    const [allReservations, setAllReservations] = useState(reservations)
    const [currentFilter, setCurrentFilter] = useState<string>('ALL')

    const filteredReservations = currentFilter == 'ALL' ? allReservations : allReservations.filter(r => r.status == currentFilter)

    const [pending, setPending] = useState(false)
    const [alert, setAlert] = useState(false)
    const [cancelReservationId, setCancelReservationId] = useState<string | undefined>(undefined)

    const alertMessage = useRef('')


    useEffect(() => {
        markReservationsAsSeen()
    }, [])

    const handleReservation = async (reservationId: string, newStatus: ReservationStatus): Promise<void> => {
        setPending(true)
        const error = await updateReservation({ reservationId, newStatus })
        if (error) {
            alertMessage.current = error
            setAlert(true)
        }
        else {
            setAllReservations(allReservations.map(res =>
                res.id == reservationId ? { ...res, status: newStatus } : res
            ))
        }
        setPending(false)
    }

    const handleCancellation = async (reservationId: string): Promise<void> => {
        setPending(true)
        const error = await cancelReservation(reservationId)
        if (error) {
            alertMessage.current = error
            setAlert(true)
        }
        else {
            setAllReservations(allReservations.map(res => res.id == reservationId ? { ...res, status: ReservationStatus.CANCELLED } : res))
        }
        setPending(false)
    }

    return (
        <main className='min-h-screen max-w-4xl mx-auto py-4 lg:py-14 space-y-8'>
            <div className='relative flex flex-col items-center justify-center gap-8'>
                <div className='text-center space-y-5'>
                    <h1 className='text-4xl font-bold w-fit mx-auto'>
                        Rezervacije
                        <Underline className='mt-1' />
                    </h1>
                    <p className='text-faint text-sm max-w-2xl'>
                        {`Pregledajte i upravljajte ${role == Role.VENDOR ? 'rezervacijama svojih objekata.' : 'svojim rezervacijama.'}`}
                    </p>
                </div>
                <Filters currentFilter={new Variable(currentFilter, setCurrentFilter)} />
                <Alert enabled={alert} message={alertMessage.current} onClose={() => setAlert(false)} />
                {cancelReservationId &&
                    <ConfirmationDialog
                        onClose={() => setCancelReservationId(undefined)}
                        onConfirm={() => handleCancellation(cancelReservationId)}
                        title='Otkazivanje'
                        message='Da li ste sigurni da želite da otkažete rezervaciju?'
                    />
                }
            </div>

            {filteredReservations.length == 0 ? (
                <div className='bg-white rounded shadow p-10 text-center'>
                    <span className='text-xl font-medium'>Nema rezervacija</span>
                </div>
            ) : (
                <div className='space-y-8'>
                    {filteredReservations.map((reservation, i) => (
                        <Card key={i} reservation={reservation} role={role} handleReservation={handleReservation} handleCancellation={() => setCancelReservationId(reservation.id)} pending={pending} />
                    ))}
                </div>
            )}
            <div className='flex justify-center'>
                <Suspense>
                    <Paging totalPages={numPages} />
                </Suspense>
            </div>
        </main>
    )
}

function Card({ reservation, role, handleReservation, handleCancellation, pending }: { reservation: ReservationAggregate, role: Role, handleReservation: (reservationId: string, newStatus: ReservationStatus) => Promise<void>, handleCancellation: (reservationId: string) => void, pending: boolean }) {
    return (
        <div className='bg-white rounded shadow hover:shadow-hover transition-shadow duration-200 flex flex-col px-10 py-7 gap-5'>
            <CardHeader reservation={reservation} />
            <div className='flex flex-col sm:flex-row justify-between gap-5'>
                <CardLeftColumn reservation={reservation} />
                <CardMiddleColumn reservation={reservation} role={role} />
                <CardRightColumn reservation={reservation} role={role} handleReservation={handleReservation} handleCancellation={handleCancellation} pending={pending} />
            </div>
        </div>
    )
}

function CardHeader({ reservation }: { reservation: ReservationAggregate }) {
    const statusBubble: { [key: string]: string } = {
        [ReservationStatus.PENDING]: 'bg-yellow-100 text-yellow-600 border-yellow-100',
        [ReservationStatus.APPROVED]: 'bg-green-100 text-green-600 border-green-100',
        [ReservationStatus.REJECTED]: 'bg-red-100 text-red-600 border-red-100',
        [ReservationStatus.EXPIRED]: 'bg-gray-100 text-gray-600 border-border-faint',
        [ReservationStatus.CANCELLED]: 'bg-orange-100 text-orange-600 border-orange-100'
    }

    return (
        <div className='flex flex-col sm:flex-row justify-between items-center gap-5'>
            <Link
                href={`/pages/search-results/${reservation.property_id}?offer=${reservation.offer}&startDate=${dayjs(reservation.start_date).format('DD.MM.YYYY')}&numAdults=${reservation.num_adults}&children=${reservation.children}`}
                className='group'
            >
                <h2 className='text-2xl font-bold leading-none group-hover:text-blue-600'>
                    {reservation.property_name}
                    <Underline className='group-hover:bg-none group-hover:bg-blue-600 mt-0.5' />
                </h2>
            </Link>
            <span className={`px-3.5 py-2 border rounded-full font-semibold text-sm ${statusBubble[reservation.status]}`}>
                {reservationStatusOptions.find(s => s.key == reservation.status)!.label.toUpperCase()}
            </span>
        </div>
    )
}

function CardLeftColumn({ reservation }: { reservation: ReservationAggregate }) {
    const children = reservation.children == '' ? [] : reservation.children.split(',')

    return (
        <div className='space-y-5'>
            <div className='flex items-center gap-2'>
                <KingBedIcon className='text-primary' />
                <span>{reservation.room_name}</span>
            </div>
            <div className='flex items-center gap-2'>
                <PeopleIcon className='text-primary' />
                <div>
                    <span>{reservation.num_adults} Odraslih</span>
                    {children.length > 0 && <span>, {children.length} {children.length == 1 ? 'Dete' : 'Dece'} uzrasta {children.join(', ')}</span>}
                </div>
            </div>
            <div className='flex items-center gap-2'>
                <CalendarMonthIcon className='text-primary mb-1' />
                <span className='flex flex-wrap'>
                    {format(new Date(reservation.start_date), 'dd.MM.yyyy')} - {format(new Date(reservation.end_date), 'dd.MM.yyyy')}
                </span>
            </div>
        </div>
    )
}

function CardMiddleColumn({ reservation, role }: { reservation: ReservationAggregate, role: Role }) {
    const transportOption: Option = transportOptions.find(t => t.key == reservation.transport)!
    const offerOption: Option = offerOptions.find(o => o.key == reservation.offer)!

    return (
        <div className='space-y-5'>
            <div className='flex items-center gap-2'>
                <transportOption.icon className='text-primary' />
                <span>{transportOption.label}</span>
            </div>
            {role == Role.VENDOR ?
                <div className='flex items-center gap-2'>
                    <offerOption.icon className='text-primary' />
                    <span>{offerOption.label}</span>
                </div>
                :
                <div className='flex items-center gap-2'>
                    <BusinessCenterSharpIcon className='text-primary' />
                    <span>{reservation.agency_name}</span>
                </div>
            }
            <div className='flex items-center gap-2'>
                <EuroIcon className='text-primary mb-1' />
                <div className='text-lg leading-none flex gap-2'>
                    <span className='font-semibold self-center'>{role == Role.VENDOR ? reservation.price - reservation.price * 0.11 : reservation.price}€</span>
                    {role == Role.VENDOR && <div className='mb-1.5 flex gap-1'>
                        <span className='text-sm line-through'>{reservation.price}€</span>
                        <span className='text-xs font-medium text-primary'>11%</span>
                    </div>}
                </div>
            </div>
        </div>
    )
}

function CardRightColumn({ reservation, role, handleReservation, handleCancellation, pending }: { reservation: ReservationAggregate, role: Role, handleReservation: (reservationId: string, newStatus: ReservationStatus) => Promise<void>, handleCancellation: (reservationId: string) => void, pending: boolean }) {
    return (
        <div className='space-y-5'>
            <div className='flex items-center gap-2'>
                <ScheduleSendRoundedIcon className='text-primary' />
                <span> Poslato: {format(new Date(reservation.created_at), 'dd.MM.yyyy')} </span>
            </div>
            {reservation.status != ReservationStatus.PENDING ?
                <div className='flex items-center gap-2'>
                    <AccessTimeFilledRoundedIcon className='text-primary' />
                    <span>Ažurirano: {format(new Date(reservation.updated_at), 'dd.MM.yyyy')}</span>
                </div>
                :
                <div className='flex items-center gap-2'>
                    <TimerIcon className='text-primary' />
                    <span>Ističe za: {getHoursRemaining(new Date(reservation.created_at))}h</span>
                </div>
            }
            {role == Role.VENDOR && reservation.status == ReservationStatus.PENDING &&
                <div className='flex justify-between'>
                    <ApproveButton
                        disabled={pending}
                        onClick={() => handleReservation(reservation.id, ReservationStatus.APPROVED)}
                    >
                        Odobri
                    </ApproveButton>
                    <DeclineButton
                        disabled={pending}
                        onClick={() => handleReservation(reservation.id, ReservationStatus.REJECTED)}
                    >
                        Odbij
                    </DeclineButton>
                </div>
            }
            {(reservation.status == ReservationStatus.APPROVED || (role == Role.USER && reservation.status == ReservationStatus.PENDING)) &&
                <div className='flex justify-end'>
                    <DeclineButton
                        disabled={pending}
                        onClick={() => handleCancellation(reservation.id)}
                    >
                        Otkaži
                    </DeclineButton>
                </div>
            }
        </div>
    )
}

function Filters({ currentFilter }: { currentFilter: Variable<string> }) {
    const filters = [{ key: 'ALL', label: 'Sve' }, ...reservationStatusOptions]

    return (
        <div className='flex flex-wrap justify-center gap-2.5'>
            {filters.map(filter => (
                <FilterButton
                    key={filter.key}
                    label={filter.label}
                    selected={currentFilter.get == filter.key}
                    onClick={() => currentFilter.set(filter.key)}
                    className='text-base'
                    paddingY='2.5'
                />
            ))}
        </div>
    )
}
