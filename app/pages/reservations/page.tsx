import 'server-only'

import prisma from '@/app/lib/db'
import { validateUser, getUserId } from '@/app/api/actions/auth'
import { notFound } from 'next/navigation'
import Style from './style'
import { ReservationStatus, Role } from '@prisma/client'
import { Prisma } from '@prisma/client'
import { ReservationAggregate } from '@/app/lib/utils'
import { expireReservations } from '@/app/api/actions/reservations'

function isReservationExpired(createdAt: Date): boolean {
    const now = new Date()
    const dayOfWeek = createdAt.getDay()

    let expirationTime: Date
    if (dayOfWeek == 5 || dayOfWeek == 6 || dayOfWeek == 0) { // Friday, Saturday, or Sunday
        // Find the next Monday after creation date
        const daysUntilMonday = dayOfWeek == 0 ? 1 : (8 - dayOfWeek) // Sunday: 1 day, Friday: 3 days, Saturday: 2 days
        const nextMonday = new Date(createdAt)
        nextMonday.setDate(createdAt.getDate() + daysUntilMonday)
        nextMonday.setHours(0, 0, 0, 0) // Set to start of Monday

        // Expire on Tuesday (24 hours after Monday starts)
        expirationTime = new Date(nextMonday.getTime() + 24 * 60 * 60 * 1000)
    } else {
        // Monday-Thursday: expire after 24 hours
        expirationTime = new Date(createdAt.getTime() + 24 * 60 * 60 * 1000)
    }

    return now > expirationTime
}

export default async function Reservations({ searchParams }: { searchParams: Promise<{ page: string }> | undefined }) {
    const params = await searchParams
    const page = Number(params?.page) || 1

    const userRole = await validateUser()
    if (!userRole) {
        notFound()
    }

    const userId = await getUserId()
    if (!userId) {
        notFound()
    }

    const commonClause = Prisma.sql`
        INNER JOIN Tour_Room ON Tour_Room.id = Reservation.tour_room_id
        INNER JOIN Tour ON Tour.id = Tour_Room.tour_id
        INNER JOIN Room_Type ON Room_Type.id = Tour_Room.room_id
        INNER JOIN Property ON Property.id = Room_Type.property_id
        INNER JOIN Agency ON Agency.id = Property.agency_id
        WHERE ${userRole == Role.VENDOR
            ? Prisma.sql`Agency.user_id = ${userId}::uuid`
            : Prisma.sql`Reservation.user_id = ${userId}::uuid`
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
                SELECT Reservation.id, Reservation.created_at, Reservation.updated_at, Reservation.status, Tour.offer, Reservation.num_adults, Reservation.children, Reservation.price, Reservation.transport, Property.name AS property_name, Room_Type.name AS room_name, Tour.start_date, Tour.end_date, Property.id AS property_id, Agency.name AS agency_name
                FROM Reservation
                ${commonClause}
                ORDER BY Reservation.updated_at DESC, Reservation.created_at DESC
                        OFFSET 15 * ${page - 1} LIMIT 15
            `
        ])

        let hasExpired: boolean = false
        reservations.forEach((reservation) => {
            if (reservation.status == ReservationStatus.PENDING && (isReservationExpired(reservation.created_at) || reservation.start_date < new Date())) {
                reservation.status = ReservationStatus.EXPIRED
                hasExpired = true
            }
        })
        if (hasExpired) {
            expireReservations()
        }

        return (
            <Style reservations={reservations} role={userRole} numPages={Math.ceil(Number(numReservations[0].count) / 15)} />
        )
    } catch (error) {
        console.error('Error in Reservations: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
