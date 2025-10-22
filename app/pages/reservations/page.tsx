import 'server-only'

import prisma from '@/app/lib/db'
import { validateUser } from '@/app/api/actions/auth'
import Style from './style'
import { ReservationStatus, Role } from '@prisma/client'
import { Prisma } from '@prisma/client'
import { ReservationAggregate } from '@/app/lib/utils'
import { updateReservation } from '@/app/api/actions/reservations'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Vaše Rezervacije',
}


export default async function Reservations({ searchParams }: { searchParams: Promise<{ page: string }> | undefined }) {
    const params = await searchParams
    const page = Number(params?.page) || 1

    const user = await validateUser()
    if (!user) {
        redirect('/pages/auth/login')
    }

    const commonClause = Prisma.sql`
        INNER JOIN Tour_Room ON Tour_Room.id = Reservation.tour_room_id
        INNER JOIN Tour ON Tour.id = Tour_Room.tour_id
        INNER JOIN Room_Type ON Room_Type.id = Tour_Room.room_id
        INNER JOIN Property ON Property.id = Room_Type.property_id
        INNER JOIN Agency ON Agency.id = Property.agency_id
        WHERE ${user.role == Role.VENDOR
            ? Prisma.sql`Agency.user_id = ${user.id}::uuid AND Reservation.status != ${ReservationStatus.PENDING}::reservation_status AND Reservation.status != ${ReservationStatus.EXPIRED}::reservation_status AND Reservation.status != ${ReservationStatus.NOT_PAYED}::reservation_status`
            : Prisma.sql`Reservation.user_id = ${user.id}::uuid`
        }
    `

    try {
        const [numReservations, reservations] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
                SELECT COUNT(*)
                FROM Reservation
                ${commonClause}
            `,
            prisma.$queryRaw<ReservationAggregate[]>`
                SELECT Reservation.id, Reservation.created_at, Reservation.updated_at, Reservation.expires_at, Reservation.status, Tour.offer, COUNT(Guest.id) FILTER (WHERE Guest.birth_date <= CURRENT_DATE - INTERVAL '18 years') as num_adults, COUNT(Guest.id) FILTER (WHERE Guest.birth_date > CURRENT_DATE - INTERVAL '18 years') as num_children, Reservation.price_eur, Reservation.transport, Property.name AS property_name, Room_Type.name AS room_name, Tour.start_date, Tour.end_date, Property.id AS property_id, Agency.name AS agency_name
                FROM Reservation
                LEFT JOIN Guest ON Reservation.id = Guest.reservation_id
                ${commonClause}
                GROUP BY Reservation.id, Reservation.created_at, Reservation.updated_at, Reservation.expires_at, Reservation.status, Tour.offer, Reservation.price_eur, Reservation.transport, Property.name, Room_Type.name, Tour.start_date, Tour.end_date, Property.id, Agency.name
                ORDER BY Reservation.updated_at DESC, Reservation.created_at DESC
                        OFFSET 15 * ${page - 1} LIMIT 15
            `
        ])

        reservations.forEach((reservation) => {
            if (reservation.status == ReservationStatus.PENDING && reservation.expires_at < new Date()) {
                reservation.status = ReservationStatus.NOT_PAYED
                updateReservation({ reservationId: reservation.id, newStatus: ReservationStatus.NOT_PAYED })
            } else if (reservation.status == ReservationStatus.PENDING && reservation.start_date < new Date()) {
                reservation.status = ReservationStatus.EXPIRED
                updateReservation({ reservationId: reservation.id, newStatus: ReservationStatus.EXPIRED })
            }
            reservation.updated_at = new Date()
        })

        return (
            <Style reservations={reservations} role={user.role} numPages={Math.ceil(Number(numReservations[0].count) / 15)} />
        )
    } catch (error) {
        console.error('Error in Reservations: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
