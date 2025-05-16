import 'server-only'

import prisma from '@/app/lib/db'
import { validateUser, getUserId } from '@/app/api/actions/auth'
import { notFound } from 'next/navigation'
import Style from './style'
import { Role } from '@prisma/client'
import { Prisma } from '@prisma/client'
import { ReservationAggregate } from '@/app/lib/utils'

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
        SELECT Reservation.id, Reservation.created_at, Reservation.updated_at, Reservation.status, Tour.offer, Reservation.num_adults, Reservation.children, Reservation.price, Property.name AS property_name, Room.name AS room_name, Tour.start_date, Tour.end_date,Tour.transport, Property.id AS property_id
        FROM Reservation
        INNER JOIN Tour ON Tour.id = Reservation.tour_id
        INNER JOIN Room ON Room.id = Reservation.room_id
        INNER JOIN Property ON Property.id = Room.property_id
        INNER JOIN Agency ON Agency.id = Reservation.agency_id
        WHERE ${userRole == Role.VENDOR
                ? Prisma.sql`Agency.user_id = ${userId}::uuid`
                : Prisma.sql`Reservation.user_id = ${userId}::uuid`
            }
        ORDER BY Reservation.updated_at DESC, Reservation.created_at DESC
        `
        return (
            <Style reservations={reservations} role={userRole} />
        )
    } catch (error) {
        console.error('Error in Reservations: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}