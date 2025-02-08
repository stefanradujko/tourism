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
    const locations = dbLocations.map((entry: { location: string }) => { return entry.location })
    const countries = dbCountries.map((entry: { country: string }) => { return entry.country })
    return Response.json(countries.concat(locations))
}