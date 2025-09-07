import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { Agency } from '@prisma/client'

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