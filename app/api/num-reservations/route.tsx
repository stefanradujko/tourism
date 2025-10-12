import { NextResponse } from 'next/server'
import prisma from '@/app/lib/db'
import { Prisma, ReservationStatus, Role } from '@prisma/client'
import { validateUser } from '@/app/api/actions/auth'


export async function GET() {
    const user = await validateUser()
    if (!user) {
        return
    }

    const agencyReservations = Prisma.sql`
        INNER JOIN Agency ON Reservation.agency_id = Agency.id
        WHERE (status = ${ReservationStatus.PAYED}::Reservation_Status
        OR status = ${ReservationStatus.CANCELLED}::Reservation_Status)
        AND seen_agency = FALSE
        AND Agency.user_id = ${user.id}::uuid
    `
    const userReservations = Prisma.sql`
        WHERE status != ${ReservationStatus.PENDING}::Reservation_Status
        AND seen_user = FALSE
        AND user_id = ${user.id}::uuid
    `

    try {
        const dbNumReservations: { count: bigint }[] = await prisma.$queryRaw`
            SELECT COUNT(*) 
            FROM Reservation
            ${user.role == Role.VENDOR ? agencyReservations : userReservations}
        `

        const numReservations: bigint = dbNumReservations[0].count
        return NextResponse.json(Number(numReservations), {
            headers: {
                'Cache-Control': 'private, max-age=600, stale-while-revalidate=60'
            }
        })
    } catch (error) {
        console.error('Error fetching num reservations: ' + error)
        return NextResponse.json({ error: 'Failed to fetch num reservations' }, { status: 500 })
    }
}
