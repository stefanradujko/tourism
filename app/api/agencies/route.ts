import { NextResponse } from "next/server";
import prisma from "../../lib/db";


export async function GET() {
    try {
        const agencies: { name: string, logoUrl: string }[] = await prisma.$queryRaw`
        SELECT name, "logoUrl"
        FROM Agency
        `

        // const logos: string[] = agencies.map((entry: { name: string, logoUrl: string }) => entry.logoUrl)

        return NextResponse.json(agencies, { headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=60' } });
    } catch (error) {
        console.error('Error fetching agency logos: ' + error);
        return NextResponse.json({ error: 'Failed to fetch agency logos' }, { status: 500 });
    }
}
