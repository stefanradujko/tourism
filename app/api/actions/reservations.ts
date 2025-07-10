'use server'

import { getUserId, validateUser } from '@/app/api/actions/auth'
import prisma from '@/app/lib/db'
import { Prisma, ReservationStatus, Role } from '@prisma/client'

export async function reserve(tourRoomId: string, numAdults: number, children: string, transport: string): Promise<string | undefined> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])
    //calc price from db
    const price = 0

    if (!userId) {
        return 'Morate biti ulogovani!'
    }
    if (role != Role.USER) {
        return 'Morate biti ulogovani kao korisnik!'
    }

    const sortedChildren = children.split(',').sort().join(',')

    try {
        await prisma.$executeRaw`
            INSERT INTO reservation (status,num_adults,children,user_id,tour_room_id,price,transport)
            VALUES (${ReservationStatus.PENDING},${numAdults},${sortedChildren},${userId},${tourRoomId},${price},${transport})
        `
    } catch (error) {
        console.error('Greška pri rezervaciji:', error)
        return 'Greška pri rezervaciji'
    }
}

export async function updateReservation(reservationStatus: { reservationId: string, newStatus: ReservationStatus }): Promise<string | undefined> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return 'Morate biti ulogovani!'
    }
    if (role != Role.VENDOR) {
        return 'Morate biti ulogovani kao agent!'
    }

    try {
        await prisma.$executeRaw`
            UPDATE reservation
            SET status = ${reservationStatus.newStatus}::Reservation_Status, updated_at = NOW()
            WHERE id = ${reservationStatus.reservationId}::uuid
        `
    } catch (error) {
        console.error('Greška pri ažuriranju rezervacije:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri ažuriranju rezervacije!'
    }
}

export async function markReservationsAsSeen(): Promise<string | undefined> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return 'Morate biti ulogovani!'
    }

    const markAgencies = Prisma.sql`
        EXISTS (
            SELECT 1
            FROM Reservation
            INNER JOIN Agency ON Reservation.agency_id = Agency.id
            WHERE Agency.user_id = ${userId}::uuid
        )
    `
    const markUsers = Prisma.sql`
        user_id = ${userId}::uuid
    `

    try {
        await prisma.$executeRaw`
            UPDATE reservation
            SET seen = TRUE
            WHERE ${role == Role.USER ? markUsers : markAgencies}
        `
    } catch (error) {
        console.error('Greška pri označavanju rezervacije kao vidljive:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri označavanju rezervacije kao vidljive!'
    }
}

export async function cancelReservation(reservationId: string): Promise<string | undefined> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return 'Morate biti ulogovani!'
    }

    const status: { status: ReservationStatus }[] = await prisma.$queryRaw`
        SELECT status 
        FROM reservation 
        WHERE id = ${reservationId}::uuid
    `
    const prevStatus = status[0].status

    if (role == Role.VENDOR && prevStatus == ReservationStatus.APPROVED) {
    }
    else if (role == Role.USER && prevStatus == ReservationStatus.APPROVED) {
    }
    else if (role == Role.USER && prevStatus == ReservationStatus.PENDING) {
        //return reserved money or do nothing
    }

    try {
        await prisma.$executeRaw`
            UPDATE reservation
            SET status = ${ReservationStatus.CANCELLED}::Reservation_Status, updated_at = NOW()
            WHERE id = ${reservationId}::uuid
        `
    } catch (error) {
        console.error('Greška pri otkazivanju rezervacije:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri otkazivanju rezervacije!'
    }
}

export async function expireReservations(): Promise<void> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return
    }

    const expireUser: Prisma.Sql = Prisma.sql`
        Reservation.user_id = ${userId}::uuid
    `
    const expireAgency: Prisma.Sql = Prisma.sql`
        EXISTS (
            SELECT 1
            FROM Agency
            INNER JOIN Reservation ON Reservation.agency_id = Agency.id
            WHERE Agency.user_id = ${userId}::uuid
        )
    `

    try {
        await prisma.$executeRaw`
            UPDATE Reservation
            SET status = ${ReservationStatus.EXPIRED}::Reservation_Status, updated_at = NOW()
            WHERE ${role == Role.USER ? expireUser : expireAgency}
            AND Reservation.status = ${ReservationStatus.PENDING}::Reservation_Status 
            AND (
                -- Weekend reservations (Fri, Sat, Sun) expire on Tuesday
                (EXTRACT(DOW FROM Reservation.created_at) IN (5, 6, 0) AND 
                 Reservation.created_at < (
                    CASE 
                        WHEN EXTRACT(DOW FROM Reservation.created_at) = 0 THEN -- Sunday
                            DATE_TRUNC('day', Reservation.created_at) + INTERVAL '2 days'
                        WHEN EXTRACT(DOW FROM Reservation.created_at) = 5 THEN -- Friday
                            DATE_TRUNC('day', Reservation.created_at) + INTERVAL '4 days'
                        WHEN EXTRACT(DOW FROM Reservation.created_at) = 6 THEN -- Saturday
                            DATE_TRUNC('day', Reservation.created_at) + INTERVAL '3 days'
                    END
                 ))
                -- Weekday reservations (Mon-Thu) expire after 24 hours
                OR (EXTRACT(DOW FROM Reservation.created_at) NOT IN (0, 5, 6) AND 
                    Reservation.created_at < NOW() - INTERVAL '24 hours')
            OR EXISTS (
                SELECT 1 
                FROM Tour
                INNER JOIN Tour_Room ON Tour_Room.tour_id = Tour.id
                WHERE Tour_Room.id = Reservation.tour_room_id
                AND Tour.start_date <= NOW()
            ))
        `
    } catch (error) {
        console.error('Greška pri setovanju isteklih rezervacija:', error instanceof Error ? error.message : 'Unknown error')
    }
}
