import { NextResponse } from 'next/server'
import prisma from '@/app/lib/db'
import { ReservationStatus, Role } from '@prisma/client'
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

    try {
        const dbNumReservations: { count: bigint }[] =
            role == Role.VENDOR ?
                await prisma.$queryRaw`
                SELECT COUNT(*) 
                FROM Reservation
                INNER JOIN Agency ON Reservation.agency_id = Agency.id
                WHERE status = ${ReservationStatus.PENDING}::Reservation_Status
                    AND Agency.user_id = ${userId}::uuid`
                :
                await prisma.$queryRaw`
                SELECT COUNT(*) 
                FROM Reservation
                WHERE updated_at IS NOT NULL
                    AND seen = FALSE
                    AND user_id = ${userId}::uuid`

        const numReservations: bigint = dbNumReservations[0].count
        return NextResponse.json(Number(numReservations))
    } catch (error) {
        console.error('Error fetching num reservations: ' + error)
        return NextResponse.json({ error: 'Failed to fetch num reservations' }, { status: 500 })
    }
}
