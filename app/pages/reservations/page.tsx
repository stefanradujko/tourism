import 'server-only'

import prisma from '@/app/lib/db'
import { validateUser, getUserId } from '@/app/api/actions/auth'
import { notFound } from 'next/navigation'
import Style from './style'
import { ReservationStatus, Role } from '@prisma/client'
import { Prisma } from '@prisma/client'
import { ReservationAggregate } from '@/app/lib/utils'
import { expireReservations } from '@/app/api/actions/reservations'

export default async function Reservations() {
    const userRole = await validateUser()
    if (!userRole) {
        notFound()
    }

    const userId = await getUserId()
    if (!userId) {
        notFound()
    }

    try {

        const reservations = await prisma.$queryRaw<ReservationAggregate[]>`
        SELECT Reservation.id, Reservation.created_at, Reservation.updated_at, Reservation.status, Tour.offer, Reservation.num_adults, Reservation.children, Reservation.price, Reservation.transport, Property.name AS property_name, Room_Type.name AS room_name, Tour.start_date, Tour.end_date, Property.id AS property_id
        FROM Reservation
        INNER JOIN Tour_Room ON Tour_Room.id = Reservation.tour_room_id
        INNER JOIN Tour ON Tour.id = Tour_Room.tour_id
        INNER JOIN Room_Type ON Room_Type.id = Tour_Room.room_id
        INNER JOIN Property ON Property.id = Room_Type.property_id
        INNER JOIN Agency ON Agency.id = Property.agency_id
        WHERE ${userRole == Role.VENDOR
                ? Prisma.sql`Agency.user_id = ${userId}::uuid`
                : Prisma.sql`Reservation.user_id = ${userId}::uuid`
            }
        ORDER BY Reservation.updated_at DESC, Reservation.created_at DESC
        `

        let hasExpired: boolean = false
        reservations.forEach((reservation) => {
            if (reservation.status == ReservationStatus.PENDING && (reservation.created_at < new Date(Date.now() - 48 * 60 * 60 * 1000) || reservation.start_date < new Date())) {
                reservation.status = ReservationStatus.EXPIRED
                hasExpired = true
            }
        })
        if (hasExpired) {
            expireReservations()
        }

        return (
            <Style reservations={reservations} role={userRole} />
        )
    } catch (error) {
        console.error('Error in Reservations: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
