import prisma from '@/app/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const dbValues = await prisma.$queryRaw<{ id: string, value: string, country_id: string }[]>`
            SELECT id, name AS value, country_id FROM Location WHERE country_id IS NOT NULL
        `
        const res = dbValues.map(entry => ({
            id: entry.id,
            country_id: entry.country_id,
            value: entry.value
        }))
        return NextResponse.json(res, { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=60' } });
    } catch (error) {
        console.error('Error fetching locations:' + error)
        return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 })
    }
}