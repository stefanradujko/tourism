import prisma from '@/app/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const dbValues = await prisma.$queryRaw<{ value: string }[]>`
            SELECT DISTINCT location AS value FROM Property
            UNION
            SELECT DISTINCT country AS value FROM Property
            UNION
            SELECT DISTINCT name AS value FROM Property
        `

        const res = dbValues.map(entry => entry.value)

        return NextResponse.json(res, { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=60' } });
    } catch (error) {
        console.error('Error fetching locations:' + error)
        return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 })
    }
}