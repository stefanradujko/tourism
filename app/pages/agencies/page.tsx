import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { Agency } from '@prisma/client'
import { Metadata } from 'next'
import { getTravelAgencySchema } from '@/app/lib/structured-data'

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

export const dynamic = 'force-static'
export const revalidate = 86400 // Revalidate once per day (24 hours)

export default async function Agencies() {
    const agencies = await getAgencies()

    const agencySchemas = agencies.map(agency => getTravelAgencySchema(agency))

    return (
        <>
            {agencySchemas.map((schema, index) => (
                <script
                    key={index}
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(schema)
                    }}
                />
            ))}

            <Style agencies={agencies} />
        </>
    )
}