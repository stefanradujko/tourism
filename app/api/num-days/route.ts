import { NextResponse } from 'next/server'
import prisma from '@/app/lib/db'


export async function GET() {
    try {
        const dbNumDays: { numDays: number }[] = await prisma.$queryRaw`
        SELECT DISTINCT (end_date - start_date) AS "numDays"
        FROM Tour
        ORDER BY "numDays" ASC
        `

        const numDays: number[] = dbNumDays.map((entry: { numDays: number }) => entry.numDays)

        return NextResponse.json(numDays, { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=60' } })
    } catch (error) {
        console.error('Error fetching num days: ' + error)
        return NextResponse.json({ error: 'Failed to fetch num days' }, { status: 500 })
    }
}