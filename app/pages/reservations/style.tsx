'use client'

import ReceiptIcon from '@mui/icons-material/Receipt'
import CancelScheduleSendIcon from '@mui/icons-material/CancelScheduleSend'
import { Role, ReservationStatus } from '@prisma/client'
import { Suspense, useEffect, useRef, useState } from 'react'
import { markReservationsAsSeen, updateReservation } from '@/app/api/actions/reservations'
import TimerIcon from '@mui/icons-material/Timer'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import PeopleIcon from '@mui/icons-material/People'
import KingBedIcon from '@mui/icons-material/KingBed'
import BusinessCenterSharpIcon from '@mui/icons-material/BusinessCenterSharp'
import { ReservationAggregate, Variable } from '@/app/lib/utils'
import { transportOptions, offerOptions, Option, reservationStatusOptions } from '@/app/lib/options'
import Link from 'next/link'
import AccessTimeFilledRoundedIcon from '@mui/icons-material/AccessTimeFilledRounded'
import ScheduleSendRoundedIcon from '@mui/icons-material/ScheduleSendRounded'
import dayjs from 'dayjs'
import Alert from '@/app/components/ui/alert'
import ConfirmationDialog from '@/app/components/ui/confirmation-dialog'
import FilterButton from '@/app/components/ui/filter-button'
import Paging from '@/app/components/ui/paging'
import Underline from '@/app/components/ui/underline'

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

    const handleCancellation = async (reservationId: string): Promise<void> => {
        setPending(true)
        const error = await updateReservation({ reservationId, newStatus: ReservationStatus.CANCELLED })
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
                        message='Da li ste sigurni da želite da otkažete rezervaciju? Ukoliko ste platili podležete uslovima otkazivanja agencije!'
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
                        <Card key={i} reservation={reservation} role={role} handleCancellation={() => setCancelReservationId(reservation.id)} pending={pending} />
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

function Card({ reservation, role, handleCancellation, pending }: { reservation: ReservationAggregate, role: Role, handleCancellation: (reservationId: string) => void, pending: boolean }) {
    return (
        <div className='bg-white rounded shadow hover:shadow-hover transition-shadow duration-200 flex flex-col px-10 py-7 gap-5'>
            <CardHeader reservation={reservation} />
            <div className='flex flex-col sm:flex-row justify-between gap-5'>
                <CardLeftColumn reservation={reservation} />
                <CardMiddleColumn reservation={reservation} role={role} />
                <CardRightColumn reservation={reservation} role={role} handleCancellation={handleCancellation} pending={pending} />
            </div>
        </div>
    )
}

function CardHeader({ reservation }: { reservation: ReservationAggregate }) {
    const statusBubble: { [key: string]: string } = {
        [ReservationStatus.PENDING]: 'bg-yellow-100 text-yellow-600 border-yellow-100',
        [ReservationStatus.PAYED]: 'bg-green-100 text-green-600 border-green-100',
        [ReservationStatus.NOT_PAYED]: 'bg-red-100 text-red-600 border-red-100',
        [ReservationStatus.EXPIRED]: 'bg-gray-100 text-gray-600 border-gray-100',
        [ReservationStatus.CANCELLED]: 'bg-orange-100 text-orange-600 border-orange-100'
    }

    return (
        <div className='flex flex-col sm:flex-row justify-between items-center gap-5'>
            <Link
                href={`/pages/search-results/${reservation.property_id}?startDate=${dayjs(reservation.start_date).format('DD.MMMM.YYYY')}&numAdults=${reservation.num_adults}&children=${reservation.num_children}`}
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
                    {reservation.num_children > 0 && <span>, {reservation.num_children} {reservation.num_children == 1 ? 'Dete' : 'Dece'}</span>}
                </div>
            </div>
            <div className='flex items-center gap-2'>
                <CalendarMonthIcon className='text-primary mb-1' />
                <span className='flex flex-wrap'>
                    {dayjs(reservation.start_date).format('DD.MM.YYYY')} - {dayjs(reservation.end_date).format('DD.MM.YYYY')}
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
                <ReceiptIcon className='text-primary' />
                <div className='flex items-center gap-1 font-semibold text-lg'>
                    <span className='tracking-wide'> {reservation.price} </span>
                    <span className='text-primary'>€</span>
                </div>
            </div>
        </div>
    )
}

function CardRightColumn({ reservation, role, handleCancellation, pending }: { reservation: ReservationAggregate, role: Role, handleCancellation: (reservationId: string) => void, pending: boolean }) {
    return (
        <div className='space-y-5'>
            <div className='flex items-center gap-2'>
                <ScheduleSendRoundedIcon className='text-primary' />
                <span> Poslato: {dayjs(reservation.created_at).format('DD.MM.YYYY')} </span>
            </div>
            {reservation.status != ReservationStatus.PENDING ?
                <div className='flex items-center gap-2'>
                    <AccessTimeFilledRoundedIcon className='text-primary' />
                    <span>Ažurirano: {dayjs(reservation.updated_at).format('DD.MM.YYYY')}</span>
                </div>
                :
                <div className='flex items-center gap-2'>
                    <TimerIcon className='text-primary' />
                    <span>Rok za uplatu: {dayjs(reservation.expires_at).format('DD.MM.YYYY')}</span>
                </div>
            }
            {(role == Role.USER && (reservation.status == ReservationStatus.PENDING || reservation.status == ReservationStatus.PAYED)) &&
                <div
                    className='ml-1 flex items-center gap-2 text-red-600 hover:text-red-500 font-semibold cursor-pointer'
                    onClick={() => !pending && handleCancellation(reservation.id)}
                >
                    <CancelScheduleSendIcon fontSize='small' />
                    <span> Otkaži </span>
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
