import { NextResponse } from "next/server";
import prisma from "../../lib/db";


export async function GET() {
    console.log("Fetching num days")
    try {
        const dbNumDays: { numDays: number }[] = await prisma.$queryRaw`
        SELECT DISTINCT "numDays"
        FROM Tour
        ORDER BY "numDays" ASC
        `

        const numDays: number[] = dbNumDays.map((entry: { numDays: number }) => entry.numDays)

        return NextResponse.json(numDays, { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=60' } });
    } catch (error) {
        console.error('Error fetching num days: ' + error);
        return NextResponse.json({ error: 'Failed to fetch num days' }, { status: 500 });
    }
}