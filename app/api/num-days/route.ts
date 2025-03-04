import prisma from "../../lib/db";

const dbNumDays: { numDays: number }[] = await prisma.$queryRaw`
    SELECT DISTINCT Tour.numDays
    FROM Tour 
    ORDER BY Tour.numDays ASC
    `

export async function GET() {
    const numDays = dbNumDays.map((entry: { numDays: number }) => { return entry.numDays })
    const response = Response.json(numDays)
    response.headers.set('Cache-Control', 'public, max-age=60*60*24, stale-while-revalidate=60');
    return response
}