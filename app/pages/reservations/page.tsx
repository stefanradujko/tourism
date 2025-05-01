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
            SELECT 
                r.id,
                r."createdAt",
                r."updatedAt",
                r.status,
            t."offer",
            r."numAdults",
            r.children,
            r.price,
            p.name as "propertyName",
            rm.name as "roomName",
            t."startDate",
            t."numDays",
            t.transport,
            t."mealPlan",
            u.email as "userEmail",
            a.name as "agencyName",
            p.id as "propertyId"
        FROM Reservation r
        LEFT JOIN Tour t ON t.id = r."tourId"
        LEFT JOIN Room rm ON rm.id = r."roomId"
        LEFT JOIN Property p ON p.id = rm."propertyId"
        LEFT JOIN public.User u ON u.id = r."userId"
        LEFT JOIN Agency a ON a.id = p."agencyId"
        WHERE ${userRole == Role.VENDOR
                ? Prisma.sql`p."agencyId" = (SELECT "agencyId" FROM Agency WHERE "userId" = ${userId}::uuid)`
                : Prisma.sql`r."userId" = ${userId}::uuid`
            }
        ORDER BY r."updatedAt" DESC
        `
        return (
            <Style reservations={reservations} role={userRole} />
        )
    } catch (error) {
        console.error('Error in Reservations: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}