import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { Agency } from '@prisma/client'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Turističke Agencije',
    description: 'Sve turističke agencije u Srbiji',
    keywords: [
        'turističke agencije',
        'turistička agencija',
        'turističke agencije srbija',
        'turističke agencije beograd',
        'turističke agencije novi sad',
        'turističke agencije niš',
        'agencije za putovanja',
    ]
}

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