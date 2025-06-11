import { NextResponse } from 'next/server'
import prisma from '@/app/lib/db'
import { Prisma, ReservationStatus, Role } from '@prisma/client'
import { validateUser } from '@/app/api/actions/auth'
import { getUserId } from '@/app/api/actions/auth'


export async function GET() {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return
    }

    const agencyReservations = Prisma.sql`
        INNER JOIN Agency ON Reservation.agency_id = Agency.id
        WHERE (status = ${ReservationStatus.PENDING}::Reservation_Status
        OR status = ${ReservationStatus.CANCELLED}::Reservation_Status)
        AND seen = FALSE
        AND Agency.user_id = ${userId}::uuid
    `
    const userReservations = Prisma.sql`
        WHERE status != ${ReservationStatus.PENDING}::Reservation_Status
        AND seen = FALSE
        AND user_id = ${userId}::uuid
    `

    try {
        const dbNumReservations: { count: bigint }[] = await prisma.$queryRaw`
            SELECT COUNT(*) 
            FROM Reservation
            ${role == Role.VENDOR ? agencyReservations : userReservations}
        `

        const numReservations: bigint = dbNumReservations[0].count
        return NextResponse.json(Number(numReservations))
    } catch (error) {
        console.error('Error fetching num reservations: ' + error)
        return NextResponse.json({ error: 'Failed to fetch num reservations' }, { status: 500 })
    }
}
