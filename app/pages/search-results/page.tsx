import 'server-only'

import prisma from '@/app/lib/db'
import { Prisma, PropertyType } from '@prisma/client'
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
    const paramNumDays: number | null = !params.numDays || params.numDays == 'Sve' ? null : parseInt(params.numDays)
    const paramAgency: string | null = !params.agency || params.agency == 'Sve' ? null : params.agency
    const paramStars: number = parseInt(params.stars || '1')
    // const paramPriceFrom: number = parseInt(params.priceFrom || '10')
    // const paramPriceTo: number = parseInt(params.priceTo || '4000')
    const paramPage: number = parseInt(params.page || '1')
    const paramSortBy: string = params.sortBy || 'date'

    let babyPresent : boolean = false

    const mapChildArray = () => {
        const array = params.children ? params.children.split(',').map(Number) : []
        for (const child of array) {
            if (isNaN(child) || child < 0 || child > 14) {
                return []
            }
            if(child <= 2){
                babyPresent = true
            }
        }
        return array
    }

    const numAdults = parseInt(params.numAdults)
    const childrenAgeArray: number[] = mapChildArray()
    const numChildren = childrenAgeArray.length
    const numPeople = numAdults + numChildren

    try {
        let orderBy: Prisma.Sql = Prisma.sql`ORDER BY min_start_date ASC`
        if (paramSortBy == 'price')
            orderBy = Prisma.sql`ORDER BY min_price ASC`
        else if (paramSortBy == 'numStars')
            orderBy = Prisma.sql`ORDER BY stars DESC`

        const withClause = Prisma.sql`
            WITH child_counts AS (
                SELECT 
                    Property.id,
                    (SELECT COUNT(*) FROM unnest(${childrenAgeArray}::int[]) AS age WHERE age > Property.max_child_age) as exceeding_count
                FROM Property
            )`

        const whereClause = Prisma.sql`
            WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                AND Tour.start_date>${paramStartDate} 
                AND Tour.start_date<${endDate} 
                AND Tour.offer=${paramOffer}::Offer

                --Logic for showing Properties with Tours that have Rooms able to accomodate number of guests that user inputed
                AND Tour_Room.num_rooms > 0
                AND (Room_Type.min_adults <= ${numAdults} + child_counts.exceeding_count AND Room_Type.max_adults >= ${numAdults} + child_counts.exceeding_count)
                AND (Room_Type.max_children >= ${numChildren} - child_counts.exceeding_count OR (Room_Type.max_children + 1 = ${numChildren} - child_counts.exceeding_count AND Room_type.additional_baby AND ${babyPresent}))
                AND (Room_Type.capacity >= ${numPeople} OR
                    (Room_Type.capacity + 1 = ${numPeople} AND Room_type.additional_baby AND ${babyPresent})
                )

                --Logic for handling transport type filters, at least one filter must be selected to return results
                AND ((${params.busTransport}::text IS NULL AND ${params.planeTransport}::text IS NULL AND ${params.ownTransport}::text IS NULL) OR
                    (
                        (${params.busTransport}::boolean = true AND Tour.transport_bus = ${params.busTransport}::boolean) OR
                        (${params.planeTransport}::boolean = true AND Tour.transport_plane = ${params.planeTransport}::boolean) OR
                        (${params.ownTransport}::boolean = true AND Tour.transport_own = ${params.ownTransport}::boolean)
                    )
                )

                --Logic for handling property type filters, at least one filter must be selected to return results
                AND ((${params.appartment}::text IS NULL AND ${params.hotel}::text IS NULL) OR
                    (
                        (${params.appartment}::boolean = true AND Property.type = ANY(${paramPropertyTypes}::Property_Type[])) OR
                        (${params.hotel}::boolean = true AND Property.type = ANY(${paramPropertyTypes}::Property_Type[]))
                    )
                )

                AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                AND (${paramNumDays}::integer IS NULL OR (Tour.end_date - Tour.start_date) = ${paramNumDays}::integer) 
                AND Property.stars>=${paramStars}`

        const [numPosts, posts] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
                ${withClause}
                SELECT COUNT(DISTINCT Property.id) AS count
                FROM Property 
                JOIN Room_Type ON Property.id = Room_Type.property_id
                JOIN Tour ON Property.id = Tour.property_id
                JOIN Agency ON Agency.id = Property.agency_id
                JOIN Tour_Room ON Tour_Room.tour_id = Tour.id AND Tour_Room.room_id = Room_Type.id
                JOIN child_counts ON child_counts.id = Property.id
                ${whereClause}`,
            prisma.$queryRaw<SearchResultsPost[]>`
                ${withClause}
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
                JOIN Room_Type ON Property.id = Room_Type.property_id
                JOIN Tour ON Property.id = Tour.property_id
                JOIN Agency ON Agency.id = Property.agency_id
                JOIN Image ON Property.id = Image.property_id
                JOIN Tour_Room ON Tour_Room.tour_id = Tour.id AND Tour_Room.room_id = Room_Type.id
                JOIN child_counts ON child_counts.id = Property.id
                ${whereClause}
                GROUP BY Property.id, Property.name, Property.type, Property.stars, 
                         Property.country, Property.location, Property.restaurant, Property.bar,
                         Property.gym, Property.parking, Property.spa, Property.pool, 
                         Property.wifi, Property.beach, Property.ski_track, Tour.discount
                ${orderBy}
                OFFSET 10*${paramPage - 1} LIMIT 10`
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