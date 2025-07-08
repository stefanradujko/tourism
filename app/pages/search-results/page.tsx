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
    const endDate: Date = new Date(params.endDate || (new Date(paramStartDate).setDate(paramStartDate.getDate() + 60)))

    const priceFrom = params.priceFrom ? parseInt(params.priceFrom) : 0;
    const priceTo = params.priceTo ? parseInt(params.priceTo) : 4000;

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
        let orderBy: Prisma.Sql = Prisma.sql`ORDER BY min_price ASC, min_start_date ASC`
        if (paramSortBy == 'numStars')
            orderBy = Prisma.sql`ORDER BY stars DESC`

        const withClause = Prisma.sql`
            WITH first_baby AS (
                    SELECT 
                        Tour_Room.id as tour_room_id,
                        MIN(child_age) as first_baby_age
                    FROM Tour_Room
                    CROSS JOIN unnest(${childrenAgeArray}::int[]) as child_age
                    WHERE child_age <= 2
                    GROUP BY Tour_Room.id
                ),
                child_prices AS (
                    SELECT 
                        Tour_Room.id as tour_room_id,
                        Child_Price.transport_type as transport,
                        SUM(
                            CASE 
                                WHEN (Child_Price.age_from <= child_age AND Child_Price.age_to >= child_age)
                                    AND (
                                        child_age > 2 
                                        OR NOT (${babyPresent} AND Room_Type.additional_baby)
                                        OR NOT EXISTS (
                                            SELECT 1 
                                            FROM first_baby fb 
                                            WHERE fb.tour_room_id = Tour_Room.id 
                                            AND fb.first_baby_age = child_age
                                        )
                                    )
                                THEN Child_Price.price
                                ELSE 0
                            END
                        ) as child_total_price
                    FROM Tour_Room
                    CROSS JOIN unnest(${childrenAgeArray}::int[]) as child_age
                    LEFT JOIN Child_Price ON Child_Price.tour_room_id = Tour_Room.id
                    JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
                    GROUP BY Tour_Room.id, Child_Price.transport_type
                ),
                child_counts AS (
                    SELECT 
                        Property.id,
                        (SELECT COUNT(*) FROM unnest(${childrenAgeArray}::int[]) AS age WHERE age > Property.max_child_age) as exceeding_count
                    FROM Property
                )`

        const whereClause = Prisma.sql`
            WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                AND Tour.start_date>${paramStartDate} 
                AND Tour.start_date<${endDate}
                AND (${paramOffer}::text IS NULL OR ${paramOffer} = 'STANDARD' OR Tour.offer=${paramOffer}::Offer)

                --Logic for showing Properties with Tours that have Rooms able to accomodate number of guests that user inputed
                AND Tour_Room.num_rooms > 0
                AND (Room_Type.min_adults <= ${numAdults} + child_counts.exceeding_count AND Room_Type.max_adults >= ${numAdults} + child_counts.exceeding_count)
                AND (Room_Type.max_children >= ${numChildren} - child_counts.exceeding_count OR (Room_Type.max_children + 1 = ${numChildren} - child_counts.exceeding_count AND Room_type.additional_baby AND ${babyPresent}))
                AND (Room_Type.capacity >= ${numPeople} OR
                    (Room_Type.capacity + 1 = ${numPeople} AND Room_type.additional_baby AND ${babyPresent})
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
            prisma.$queryRaw<{ count: bigint }[]>`
                ${withClause}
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
                        ROUND(
                            (
                                CASE 
                                    WHEN Price.fixed_room_price IS NOT NULL THEN Price.fixed_room_price
                                    WHEN Price.single_adult_price IS NOT NULL AND ((${numAdults} = 1 AND ${numChildren} = 0) OR (child_counts.exceeding_count = 1 and ${numAdults} = 0))
                                        THEN Price.single_adult_price
                                    ELSE
                                        CASE 
                                            WHEN Price.sofa_adult_price IS NOT NULL AND ${numAdults} + child_counts.exceeding_count > 2 * Room_Type.double_beds + Room_Type.single_beds
                                                THEN Price.base_price * (Room_Type.double_beds * 2 + Room_Type.single_beds) + 
                                                    Price.sofa_adult_price * (${numAdults} + child_counts.exceeding_count - Room_Type.double_beds * 2 - Room_Type.single_beds)
                                            ELSE Price.base_price * (${numAdults} + child_counts.exceeding_count)
                                        END + COALESCE(child_prices.child_total_price, 0)
                                END
                            ) * (1 - COALESCE(Tour.discount, 0))
                        ) as calculated_price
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
                WHERE calculated_price >= ${priceFrom} AND calculated_price <= ${priceTo}`,
            prisma.$queryRaw<SearchResultsPost[]>`
                ${withClause}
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
                        ROUND(
                            (
                                CASE 
                                    WHEN Price.fixed_room_price IS NOT NULL THEN Price.fixed_room_price
                                    WHEN Price.single_adult_price IS NOT NULL AND ((${numAdults} = 1 AND ${numChildren} = 0) OR (child_counts.exceeding_count = 1 and ${numAdults} = 0))
                                        THEN Price.single_adult_price
                                    ELSE
                                        CASE 
                                            WHEN Price.sofa_adult_price IS NOT NULL AND ${numAdults} + child_counts.exceeding_count > 2 * Room_Type.double_beds + Room_Type.single_beds
                                                THEN Price.base_price * (Room_Type.double_beds * 2 + Room_Type.single_beds) + 
                                                    Price.sofa_adult_price * (${numAdults} + child_counts.exceeding_count - Room_Type.double_beds * 2 - Room_Type.single_beds)
                                            ELSE Price.base_price * (${numAdults} + child_counts.exceeding_count)
                                        END + COALESCE(child_prices.child_total_price, 0)
                                END
                            ) * (1 - COALESCE(Tour.discount, 0))
                        ) as calculated_price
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
                OFFSET 1*${paramPage - 1} LIMIT 1`        ])
        console.table(posts)
        return (
            <Style
                posts={posts}
                offer={params.offer}
                location={params.location}
                numAdults={params.numAdults}
                childrenArray={params.children}
                startDate={params.startDate}
                numPages={Number(numPosts[0].count) / 1}
            />
        )
    } catch (error) {
        console.error('Error in SearchResults: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
