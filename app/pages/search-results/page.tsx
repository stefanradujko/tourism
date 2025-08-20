import 'server-only'

import prisma from '@/app/lib/db'
import { Prisma, PropertyType } from '@prisma/client'
import { SearchResultsPost, SearchResultsParams } from '@/app/lib/utils'
import Style from './style'
import { getChildPriceCalculationsSQL, getTotalPriceSQL } from '@/app/lib/price'

export default async function SearchResults({ searchParams }: { searchParams: Promise<SearchResultsParams> | undefined }) {
    const params: SearchResultsParams | undefined = await searchParams
    if (!params?.location || !params?.startDate || !params?.numAdults) {
        return <></>
    }

    const paramLocation: string = params.location
    const paramStartDate: Date = new Date(params.startDate)
    const endDate: Date = new Date(params.endDate || (new Date(paramStartDate).setDate(paramStartDate.getDate() + 60)))
    // Simple day increment logic - check if selected date is tomorrow or day after tomorrow
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Reset time to start of day
    
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)
    
    const dayAfterTomorrow = new Date(today)
    dayAfterTomorrow.setDate(today.getDate() + 2)
    
    // Compare only the date parts (year, month, day) to avoid time-related mismatches
    const isTomorrow: boolean = paramStartDate.getFullYear() === tomorrow.getFullYear() && 
                               paramStartDate.getMonth() === tomorrow.getMonth() && 
                               paramStartDate.getDate() === tomorrow.getDate()
    
    const isDayAfterTomorrow: boolean = paramStartDate.getFullYear() === dayAfterTomorrow.getFullYear() && 
                                       paramStartDate.getMonth() === dayAfterTomorrow.getMonth() && 
                                       paramStartDate.getDate() === dayAfterTomorrow.getDate()
    
    console.log('isTomorrow:', isTomorrow, 'isDayAfterTomorrow:', isDayAfterTomorrow)

    const priceFrom = params.priceFrom ? parseInt(params.priceFrom) : 0;
    const priceTo = params.priceTo ? parseInt(params.priceTo) : 20000;

    const paramOffer: string = params.offer || 'STANDARD'
    const paramPropertyTypes: PropertyType[] = []
    if (!params.apartment || params.apartment == 'true') paramPropertyTypes.push(PropertyType.APARTMENT)
    if (!params.hotel || params.hotel == 'true') paramPropertyTypes.push(PropertyType.HOTEL)
    const paramNumDays: number | null = !params.numDays || params.numDays == 'Sve' ? null : parseInt(params.numDays)
    const paramAgency: string | null = !params.agency || params.agency == 'Sve' ? null : params.agency
    const paramStars: number = parseInt(params.stars || '1')
    const paramPage: number = parseInt(params.page || '1')
    const paramSortBy: string = params.sortBy || 'date'

    let babyPresent: boolean = false

    const mapChildArray = () => {
        const array = params.children ? params.children.split(',').map(Number) : []
        for (const child of array) {
            if (isNaN(child) || child < 0 || child > 14) {
                return []
            }
            if (child <= 2) {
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
        let orderBy: Prisma.Sql = Prisma.sql`ORDER BY min_start_date ASC, min_price ASC`
        if (paramSortBy == 'price')
            orderBy = Prisma.sql`ORDER BY min_price ASC, min_start_date ASC`
        if (paramSortBy == 'numStars')
            orderBy = Prisma.sql`ORDER BY stars DESC`

        const priceCTEs = getChildPriceCalculationsSQL({ childrenAgeArray, babyPresent })
        const totalPriceExpr = getTotalPriceSQL({ numAdults, numChildren })

        const whereClause = Prisma.sql`
            WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation})
                AND (CASE 
                    WHEN ${isDayAfterTomorrow} THEN
                        Tour.start_date >= ${paramStartDate}
                    WHEN ${isTomorrow} THEN
                        Tour.start_date >= ${paramStartDate} + INTERVAL '24 hours'
                    ELSE
                        Tour.start_date >= ${paramStartDate} + INTERVAL '48 hours'
                END)
                AND Tour.start_date < ${endDate}
                AND (${paramOffer}::text IS NULL OR ${paramOffer} = 'STANDARD' OR Tour.offer=${paramOffer}::Offer)

                --Logic for showing Properties with Tours that have Rooms able to accomodate number of guests that user inputed
                AND Tour_Room.num_rooms > 0
                AND (Room_Type.min_adults <= ${numAdults} + child_counts.exceeding_count AND Room_Type.max_adults >= ${numAdults} + child_counts.exceeding_count)
                AND (Room_Type.max_children >= ${numChildren} - child_counts.exceeding_count OR (Room_Type.max_children + 1 = ${numChildren} - child_counts.exceeding_count AND Room_Type.additional_baby AND ${babyPresent}))
                AND (Room_Type.capacity >= ${numPeople} OR
                    (Room_Type.capacity + 1 = ${numPeople} AND Room_Type.additional_baby AND ${babyPresent})
                )

                --Logic for handling transport type filters, at least one filter must be selected to return results
                AND ((${params.bus}::text IS NULL AND ${params.plane}::text IS NULL AND ${params.own}::text IS NULL) OR
                    (
                        (${params.bus}::boolean = true AND Tour.transport_bus = ${params.bus}::boolean) OR
                        (${params.plane}::boolean = true AND Tour.transport_plane = ${params.plane}::boolean) OR
                        (${params.own}::boolean = true AND Tour.transport_own = ${params.own}::boolean)
                    )
                )

                --Logic for handling property type filters, at least one filter must be selected to return results
                AND ((${params.apartment}::text IS NULL AND ${params.hotel}::text IS NULL) OR
                    (
                        (${params.apartment}::boolean = true AND Property.type = ANY(${paramPropertyTypes}::Property_Type[])) OR
                        (${params.hotel}::boolean = true AND Property.type = ANY(${paramPropertyTypes}::Property_Type[]))
                    )
                )

                AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                AND (${paramNumDays}::integer IS NULL OR (Tour.end_date - Tour.start_date) = ${paramNumDays}::integer) 
                AND Property.stars>=${paramStars}`

        const [numPosts, posts] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>(
                Prisma.sql`
                    ${priceCTEs}
                    , calculated_prices AS (
                        SELECT 
                            Property.id as property_id,
                            Property.name, Property.type, Property.stars, 
                            Property.country, Property.location, Property.restaurant, Property.bar,
                            Property.gym, Property.parking, Property.spa, Property.pool, 
                            Property.wifi, Property.beach, Property.ski_track, 
                            Image.image_url,
                            Tour.start_date, 
                            Agency.logo_url as agency_logo_url,
                            Agency.name as agency_name,
                            Tour.discount,
                            ${Prisma.raw(totalPriceExpr)} as calculated_price
                        FROM Property 
                        JOIN Agency ON Agency.id = Property.agency_id
                        JOIN Image ON Property.id = Image.property_id
                        JOIN Room_Type ON Property.id = Room_Type.property_id
                        JOIN Tour_Room ON Room_Type.id = Tour_Room.room_id
                        JOIN Tour ON Tour_Room.tour_id = Tour.id
                        JOIN Price ON Price.tour_room_id = Tour_Room.id
                        LEFT JOIN child_prices ON child_prices.tour_room_id = Tour_Room.id 
                            AND child_prices.transport = Price.transport_type
                        JOIN child_counts ON child_counts.id = Room_Type.property_id
                        ${whereClause}
                    )
                    SELECT COUNT(DISTINCT property_id) AS count
                    FROM calculated_prices
                    WHERE calculated_price >= ${priceFrom} AND calculated_price <= ${priceTo}`
            ),
            prisma.$queryRaw<SearchResultsPost[]>(
                Prisma.sql`
                    ${priceCTEs}
                    , calculated_prices AS (
                        SELECT 
                            Property.id as property_id,
                            Property.name, Property.type, Property.stars, 
                            Property.country, Property.location, Property.restaurant, Property.bar,
                            Property.gym, Property.parking, Property.spa, Property.pool, 
                            Property.wifi, Property.beach, Property.ski_track, 
                            Image.image_url,
                            Tour.start_date, 
                            Agency.logo_url as agency_logo_url,
                            Agency.name as agency_name,
                            Tour.discount,
                            ${Prisma.raw(totalPriceExpr)} as calculated_price
                        FROM Property 
                        JOIN Agency ON Agency.id = Property.agency_id
                        JOIN Image ON Property.id = Image.property_id
                        JOIN Room_Type ON Property.id = Room_Type.property_id
                        JOIN Tour_Room ON Room_Type.id = Tour_Room.room_id
                        JOIN Tour ON Tour_Room.tour_id = Tour.id
                        JOIN Price ON Price.tour_room_id = Tour_Room.id
                        LEFT JOIN child_prices ON child_prices.tour_room_id = Tour_Room.id 
                            AND child_prices.transport = Price.transport_type
                        JOIN child_counts ON child_counts.id = Room_Type.property_id
                        ${whereClause}
                    )
                    SELECT 
                        property_id as id,
                        name, type, stars, 
                        country, location, restaurant, bar,
                        gym, parking, spa, pool, 
                        wifi, beach, ski_track, 
                        MIN(image_url) as image_url,
                        MIN(start_date) as min_start_date, 
                        MIN(agency_logo_url) as agency_logo_url,
                        MIN(agency_name) as agency_name,
                        MAX(discount) as discount,
                        MIN(calculated_price) as min_price
                    FROM calculated_prices
                    WHERE calculated_price >= ${priceFrom} AND calculated_price <= ${priceTo}
                    GROUP BY property_id, name, type, stars, 
                             country, location, restaurant, bar,
                             gym, parking, spa, pool, 
                             wifi, beach, ski_track
                    ${orderBy}
                    OFFSET 10*${paramPage - 1} LIMIT 10`
            )
        ])
        return (
            <Style
                posts={posts}
                location={params.location}
                numAdults={params.numAdults}
                childrenArray={params.children || ''}
                startDate={params.startDate}
                numResults={Number(numPosts[0].count)}
            />
        )
    } catch (error) {
        console.error('Error in SearchResults: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
