import prisma from "../../lib/db";

const dbLocations: { location: string }[] = await prisma.$queryRaw`
    SELECT DISTINCT Property.location
    FROM Property 
    `
const dbCountries: { country: string }[] = await prisma.$queryRaw`
    SELECT DISTINCT Property.country
    FROM Property 
    `

export async function GET() {
    console.log("call")
    const locations = dbLocations.map((entry: { location: string }) => { return entry.location })
    const countries = dbCountries.map((entry: { country: string }) => { return entry.country })
    const response = Response.json(countries.concat(locations))
    response.headers.set('Cache-Control', 'public, max-age=60*60*24, stale-while-revalidate=60');
    return response
}