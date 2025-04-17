import prisma from '@/app/lib/db'
import Style from './style'
import { Agency } from '@/app/lib/utils'

export default async function Agencies() {
    const agencies: Agency[] = await prisma.$queryRaw`
    SELECT * 
    FROM Agency
    `

    return (
        <Style agencies={agencies} />
    )
}