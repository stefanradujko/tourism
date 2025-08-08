import prisma from '@/app/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const dbValues = await prisma.$queryRaw<{ id: string, value: string }[]>`
            SELECT DISTINCT id, name AS value FROM Country
        `
        const res = dbValues.map(entry => ({
            id: entry.id,
            value: entry.value
        }))
        return NextResponse.json(res, { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=60' } });
    } catch (error) {
        console.error('Error fetching countries:' + error)
        return NextResponse.json({ error: 'Failed to fetch countries' }, { status: 500 })
    }
}