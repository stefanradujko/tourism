import { NextResponse } from 'next/server'
import { validateUser } from '../actions/auth'
import prisma from '@/app/lib/db'

export async function GET() {
    try {
        const user = await validateUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const pendingReservations = await prisma.$queryRaw<{ count: bigint }[]>`
            SELECT COUNT(*) as count
            FROM Reservation
            WHERE user_id = ${user.id}::uuid
            AND status = 'PENDING'
        `

        const count = Number(pendingReservations[0]?.count || 0)
        
        return NextResponse.json({ 
            hasPendingReservations: count > 0,
            count: count
        })
    } catch (error) {
        console.error('Error checking pending reservations:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
