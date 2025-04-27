import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { Agency } from '@prisma/client'

export default async function Agencies() {
    const agencies: Agency[] = await prisma.$queryRaw`
    SELECT * 
    FROM Agency
    `

    return (
        <Style agencies={agencies} />
    )
}