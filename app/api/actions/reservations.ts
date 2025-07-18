'use server'

import { getUserId, validateUser } from '@/app/api/actions/auth'
import prisma from '@/app/lib/db'
import { Prisma, ReservationStatus, Role } from '@prisma/client'

export async function reserve(tourRoomId: string, numAdults: number, children: string, transport: string): Promise<string | undefined> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return 'Morate biti ulogovani!'
    }
    if (role != Role.USER) {
        return 'Morate biti ulogovani kao korisnik!'
    }

    let babyPresent: boolean = false
    const mapChildArray = () => {
        if (!children || children.trim() === "") return []
        return children
            .split(',')
            .map(s => s.trim())
            .filter(s => s !== "" && !isNaN(Number(s)))
            .map(Number)
            .filter(n => Number.isInteger(n) && n >= 0 && n <= 14)
    }
    const childrenAgeArray: number[] = mapChildArray()
    const numChildren = childrenAgeArray.length

    try {
        const price = await prisma.$queryRaw<{ total_price: number }[]>`
            WITH first_baby AS (
                SELECT 
                    Tour_Room.id as tour_room_id,
                    MIN(child_age) as first_baby_age
                FROM Tour_Room
                CROSS JOIN unnest(${childrenAgeArray}::int[]) as child_age
                WHERE child_age::int <= 2
                AND Tour_Room.id = ${tourRoomId}::uuid
                GROUP BY Tour_Room.id
            ),
            child_prices AS (
                SELECT 
                    Tour_Room.id as tour_room_id,
                    Child_Price.transport_type as transport,
                    SUM(
                        CASE 
                            WHEN (Child_Price.age_from::int <= child_age::int AND Child_Price.age_to::int >= child_age::int)
                                AND (
                                    child_age::int > 2 
                                    OR NOT (${babyPresent} AND Room_Type.additional_baby)
                                    OR NOT EXISTS (
                                        SELECT 1 
                                        FROM first_baby fb 
                                        WHERE fb.tour_room_id = Tour_Room.id
                                        AND fb.first_baby_age::int = child_age::int
                                    )
                                )
                            THEN Child_Price.price
                            ELSE 0
                        END
                    ) as child_total_price
                FROM Tour_Room
                CROSS JOIN unnest(${childrenAgeArray}::int[]) as child_age
                LEFT JOIN Child_Price ON Child_Price.tour_room_id = Tour_Room.id
                JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
                WHERE Tour_Room.id = ${tourRoomId}::uuid
                GROUP BY Tour_Room.id, Child_Price.transport_type
            ),
            exceeding_children AS (
                SELECT COUNT(*) as count
                FROM Property
                JOIN Room_Type ON Property.id = Room_Type.property_id
                JOIN Tour_Room ON Room_Type.id = Tour_Room.room_id
                CROSS JOIN unnest(${childrenAgeArray}::int[]) AS age
                WHERE Tour_Room.id = ${tourRoomId}::uuid
                  AND age > Property.max_child_age
            )
            SELECT DISTINCT ON (Tour_Room.id)
                ROUND((
                    CASE 
                        WHEN Price.fixed_room_price IS NOT NULL THEN Price.fixed_room_price
                        WHEN Price.single_adult_price IS NOT NULL AND ((${numAdults} = 1 AND ${numChildren} = 0) OR ((SELECT count FROM exceeding_children) = 1 and ${numAdults} = 0))
                            THEN Price.single_adult_price
                        ELSE
                            CASE 
                                WHEN Price.sofa_adult_price IS NOT NULL AND ${numAdults} + (SELECT count FROM exceeding_children) > 2 * Room_Type.double_beds + Room_Type.single_beds
                                    THEN Price.base_price * (Room_Type.double_beds * 2 + Room_Type.single_beds) + 
                                        Price.sofa_adult_price * (${numAdults} + (SELECT count FROM exceeding_children) - Room_Type.double_beds * 2 - Room_Type.single_beds)
                                ELSE Price.base_price * (${numAdults} + (SELECT count FROM exceeding_children))
                            END + COALESCE(child_prices.child_total_price, 0)
                    END
                ) * (1 - COALESCE(Tour.discount, 0))) as total_price
            FROM Price 
            JOIN Tour_Room on Price.tour_room_id = Tour_Room.id
            JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
            JOIN Tour ON Tour_Room.tour_id = Tour.id
            LEFT JOIN child_prices ON Tour_Room.id = child_prices.tour_room_id AND child_prices.transport::text = ${transport}::text
            WHERE Tour_Room.id = ${tourRoomId}::uuid
            ORDER BY Tour_Room.id
        `
        await prisma.$executeRaw`
            INSERT INTO reservation (status,num_adults,children,user_id,tour_room_id,price,transport)
            VALUES (${ReservationStatus.PENDING},${numAdults},${childrenAgeArray},${userId},${tourRoomId},${price[0]?.total_price},${transport})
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
