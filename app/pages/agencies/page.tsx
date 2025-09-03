import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { Agency } from '@prisma/client'

// Force static generation
export const dynamic = 'force-static'
export const revalidate = 86400 // Revalidate every day

async function getAgencies(): Promise<Agency[]> {
    const agencies: Agency[] = await prisma.$queryRaw`
    SELECT * 
    FROM Agency
    `
    return agencies
}

export default async function Agencies() {
    const agencies = await getAgencies()

    return (
        <Style agencies={agencies} />
    )
}