import 'server-only'

import prisma from '@/app/lib/db'
import { Prisma, PropertyType, Transport } from '@prisma/client'
import { SearchResultsPost, SearchResultsParams } from '@/app/lib/utils'
import Style from './style'

export default async function SearchResults({ searchParams }: { searchParams: Promise<SearchResultsParams> | undefined }) {
    const params: SearchResultsParams | undefined = await searchParams
    if (!params?.offer || !params?.location || !params?.startDate || !params?.numAdults) {
        return <></>
    }

    const paramOffer: string = params.offer
    const paramLocation: string = params.location
    const paramStartDate: Date = new Date(params.startDate)
    // const paramNumAdults: number = parseInt(params.numAdults)

    // if (isNaN(paramStartDate.getTime()) || isNaN(paramNumAdults) || paramNumAdults < 1) {
    //     return <></>
    // }
    // const paramChildren: number[] = params.children ? params.children.split(',').map(Number) : []
    // for (const child of paramChildren) {
    //     if (isNaN(child) || child < 0 || child > 14) {
    //         return <></>
    //     }
    // }
    const endDate: Date = new Date(paramStartDate)
    endDate.setDate(paramStartDate.getDate() + 60)

    const paramPropertyTypes: PropertyType[] = []
    if (!params.appartment || params.appartment == 'true') paramPropertyTypes.push(PropertyType.APARTMENT)
    if (!params.hotel || params.hotel == 'true') paramPropertyTypes.push(PropertyType.HOTEL)
    const paramTransport: Transport[] = []
    // if (params.organizedTransport == 'true' && params.ownTransport == 'true') paramTransport.push(Transport.ALL)
    // if (!params.organizedTransport || params.organizedTransport == 'true') paramTransport.push(Transport.ORGANIZED)
    if (!params.ownTransport || params.ownTransport == 'true') paramTransport.push(Transport.OWN)
    const paramNumDays: number | null = !params.numDays || params.numDays == 'Sve' ? null : parseInt(params.numDays)
    const paramAgency: string | null = !params.agency || params.agency == 'Sve' ? null : params.agency
    const paramStars: number = parseInt(params.stars || '1')
    // const paramPriceFrom: number = parseInt(params.priceFrom || '10')
    // const paramPriceTo: number = parseInt(params.priceTo || '4000')
    const paramPage: number = parseInt(params.page || '1')
    const paramSortBy: string = params.sortBy || 'date'

    try {
        let orderBy: Prisma.Sql = Prisma.sql`ORDER BY min_start_date ASC`
        if (paramSortBy == 'price')
            orderBy = Prisma.sql`ORDER BY min_price ASC`
        else if (paramSortBy == 'numStars')
            orderBy = Prisma.sql`ORDER BY stars DESC`

        const [numPosts, posts] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
                SELECT COUNT(DISTINCT Property.id) AS count
                FROM Property 
                INNER JOIN Room ON Property.id = Room.property_id
                INNER JOIN Tour ON Property.id = Tour.property_id
                INNER JOIN Agency ON Agency.id = Property.agency_id
                WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                    AND Tour.start_date>${paramStartDate} 
                    AND Tour.start_date<${endDate} 
                    AND Tour.offer=${paramOffer}::Offer
                    AND (array_length(${paramPropertyTypes}::Property_Type[], 1) IS NULL OR Property.type = ANY(${paramPropertyTypes}::Property_Type[]))
                    AND (array_length(${paramTransport}::Transport[], 1) IS NULL OR Tour.transport = ANY(${paramTransport}::Transport[]))
                    AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                    AND (${paramNumDays}::integer IS NULL OR (Tour.end_date - Tour.start_date) = ${paramNumDays}::integer) 
                    AND Property.stars>=${paramStars}
            `,
            prisma.$queryRaw<SearchResultsPost[]>`
                SELECT 
                    Property.id, Property.name, Property.type, Property.stars, 
                    Property.country, Property.location, Property.restaurant, Property.bar,
                    Property.gym, Property.parking, Property.spa, Property.pool, 
                    Property.wifi, Property.beach, Property.ski_track, Tour.discount,
                    MIN(Image.image_url) as image_url,
                    MIN(Tour.start_date) as min_start_date, 
                    MAX(Tour.start_date) as max_start_date,
                    MIN(Agency.logo_url) as agency_logo_url,
                    MIN(Agency.name) as agency_name
                FROM Property 
                INNER JOIN Room ON Property.id = Room.property_id
                INNER JOIN Tour ON Property.id = Tour.property_id
                INNER JOIN Agency ON Agency.id = Property.agency_id
                INNER JOIN Image ON Property.id = Image.property_id
                WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                    AND Tour.start_date>${paramStartDate} 
                    AND Tour.start_date<${endDate} 
                    AND Tour.offer=${paramOffer}::Offer
                    AND (array_length(${paramPropertyTypes}::Property_Type[], 1) IS NULL OR Property.type = ANY(${paramPropertyTypes}::Property_Type[]))
                    AND (array_length(${paramTransport}::Transport[], 1) IS NULL OR Tour.transport = ANY(${paramTransport}::Transport[]))
                    AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                    AND (${paramNumDays}::integer IS NULL OR (Tour.end_date - Tour.start_date) = ${paramNumDays}::integer) 
                    AND Property.stars>=${paramStars}
                GROUP BY Property.id, Property.name, Property.type, Property.stars, 
                         Property.country, Property.location, Property.restaurant, Property.bar,
                         Property.gym, Property.parking, Property.spa, Property.pool, 
                         Property.wifi, Property.beach, Property.ski_track, Tour.discount
                ${orderBy}
                OFFSET 10*${paramPage - 1} LIMIT 10
            `
        ])

        return (
            <Style
                posts={posts}
                offer={params.offer}
                location={params.location}
                numAdults={params.numAdults}
                childrenArray={params.children}
                startDate={params.startDate}
                numPages={Number(numPosts[0].count) / 10}
            />
        )
    } catch (error) {
        console.error('Error in SearchResults: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}