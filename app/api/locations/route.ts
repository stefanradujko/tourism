import prisma from "../../lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        // Execute both queries in parallel
        const [dbLocations, dbCountries] = await Promise.all([
            prisma.$queryRaw<{ location: string }[]>`
                SELECT DISTINCT location
                FROM Property
                ORDER BY location
            `,
            prisma.$queryRaw<{ country: string }[]>`
                SELECT DISTINCT country
                FROM Property
                ORDER BY country
            `
        ]);

        const locations: string[] = dbLocations.map((entry: { location: string }) => entry.location);
        const countries: string[] = dbCountries.map((entry: { country: string }) => entry.country);

        return NextResponse.json(countries.concat(locations), { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=60' } });
    } catch (error) {
        console.error('Error fetching locations:' + error);
        return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 });
    }
}