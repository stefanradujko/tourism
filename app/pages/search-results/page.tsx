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
    const paramNumAdults: number = parseInt(params.numAdults)

    if (isNaN(paramStartDate.getTime()) || isNaN(paramNumAdults) || paramNumAdults < 1) {
        return <></>
    }
    const paramChildren: number[] = params.children?.split(',').map(Number) || []
    for (const child of paramChildren) {
        if (isNaN(child) || child < 0 || child > 14) {
            return <></>
        }
    }
    const endDate: Date = new Date(paramStartDate)
    endDate.setDate(paramStartDate.getDate() + 60)

    const paramPropertyTypes: PropertyType[] = []
    if (!params.appartment || params.appartment == 'true') paramPropertyTypes.push(PropertyType.APARTMENT)
    if (!params.hotel || params.hotel == 'true') paramPropertyTypes.push(PropertyType.HOTEL)
    const paramTransport: Transport[] = []
    if (params.organizedTransport == 'true' && params.ownTransport == 'true') paramTransport.push(Transport.ALL)
    if (!params.organizedTransport || params.organizedTransport == 'true') paramTransport.push(Transport.ORGANIZED)
    if (!params.ownTransport || params.ownTransport == 'true') paramTransport.push(Transport.OWN)
    const paramNumDays: number | null = !params.numDays || params.numDays == 'Sve' ? null : parseInt(params.numDays)
    const paramAgency: string | null = !params.agency || params.agency == 'Sve' ? null : params.agency
    const paramStars: number = parseInt(params.stars || '1')
    const paramPriceFrom: number = parseInt(params.priceFrom || '10')
    const paramPriceTo: number = parseInt(params.priceTo || '4000')
    const paramPage: number = parseInt(params.page || '1')
    const paramSortBy: string = params.sortBy || 'date'

    try {
        let orderBy: Prisma.Sql = Prisma.sql`ORDER BY "minStartDate" ASC`
        if (paramSortBy == 'price')
            orderBy = Prisma.sql`ORDER BY "minPrice" ASC`
        else if (paramSortBy == 'numStars')
            orderBy = Prisma.sql`ORDER BY stars DESC`

        const [numPosts, posts] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
                WITH RoomPriceCalculation AS (
                    SELECT 
                        Property.id as "propertyId",
                        Room.id as "roomId",
                        Tour.id as "tourId",
                        Tour."startDate",
                        Tour.discount,
                        CEIL((
                            -- Base price for required adults (multiply by number of required adults)
                            (SELECT ap."basePrice" FROM Adult_Price ap WHERE ap."roomId" = Room.id AND ap."tourId" = Tour.id) * Room."numRequiredAdults"
                            +
                            -- Additional price for extra adults (if allowed and needed)
                            CASE 
                                WHEN Room."onlyOptionalChildren" = false AND ${paramNumAdults} > Room."numRequiredAdults" 
                                THEN (SELECT ap."additionalPrice" FROM Adult_Price ap WHERE ap."roomId" = Room.id AND ap."tourId" = Tour.id) 
                                    * LEAST(${paramNumAdults} - Room."numRequiredAdults", Room."numOptionalPeople")
                                ELSE 0
                            END
                            +
                            -- Price for children
                            CASE 
                                WHEN array_length(${paramChildren}::int[], 1) > 0 THEN
                                    (
                                        SELECT COALESCE(SUM(cp.price), 0)
                                        FROM unnest(${paramChildren}::int[]) AS child_age
                                        LEFT JOIN Children_Price cp ON cp."roomId" = Room.id 
                                                                    AND cp."tourId" = Tour.id
                                                                    AND child_age BETWEEN cp."ageFrom" AND cp."ageTo"
                                    )
                                ELSE 0
                            END
                        ) * 
                        -- Apply tour discount if available
                        CASE 
                            WHEN Tour.discount IS NOT NULL 
                            THEN (1 - Tour.discount::float)
                            ELSE 1
                        END)::int as "totalPrice"
                    FROM Property
                    INNER JOIN Room ON Property.id = Room."propertyId"
                    INNER JOIN Tour ON Property.id = Tour."propertyId"
                    WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                    AND Tour."startDate">${paramStartDate} 
                    AND Tour."startDate"<${endDate} 
                    AND Room."numRequiredAdults" <= ${paramNumAdults}
                    AND (${paramNumAdults} + COALESCE(array_length(${paramChildren}::int[], 1), 0)) <= (Room."numRequiredAdults" + Room."numOptionalPeople")
                    AND (Room."onlyOptionalChildren" = false OR ${paramNumAdults} <= Room."numRequiredAdults")
                    AND Tour."offer"=${paramOffer}::"Offer"
                    AND (array_length(${paramPropertyTypes}::"PropertyType"[], 1) IS NULL OR Property.type = ANY(${paramPropertyTypes}::"PropertyType"[]))
                    AND (array_length(${paramTransport}::"Transport"[], 1) IS NULL OR Tour.transport = ANY(${paramTransport}::"Transport"[]))
                    AND (${paramNumDays}::integer IS NULL OR Tour."numDays"=${paramNumDays}::integer) 
                    AND Property.stars>=${paramStars}
                )
                SELECT COUNT(*) AS count
                FROM (
                    SELECT rpc."propertyId"
                    FROM RoomPriceCalculation rpc
                    INNER JOIN Property ON Property.id = rpc."propertyId"
                    INNER JOIN Agency ON Agency.id = Property."agencyId"
                    WHERE rpc."totalPrice" BETWEEN ${paramPriceFrom} AND ${paramPriceTo}
                    AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                    GROUP BY rpc."propertyId"
                ) AS filteredProperties 
            `,
            prisma.$queryRaw<SearchResultsPost[]>`
                WITH RoomPriceCalculation AS (
                    SELECT 
                        Property.id as "propertyId",
                        Room.id as "roomId",
                        Tour.id as "tourId",
                        Tour."startDate",
                        Tour.discount,
                        CEIL((
                            -- Base price for required adults (multiply by number of required adults)
                            (SELECT ap."basePrice" FROM Adult_Price ap WHERE ap."roomId" = Room.id AND ap."tourId" = Tour.id) * Room."numRequiredAdults"
                            +
                            -- Additional price for extra adults (if allowed and needed)
                            CASE 
                                WHEN Room."onlyOptionalChildren" = false AND ${paramNumAdults} > Room."numRequiredAdults" 
                                THEN (SELECT ap."additionalPrice" FROM Adult_Price ap WHERE ap."roomId" = Room.id AND ap."tourId" = Tour.id) 
                                    * LEAST(${paramNumAdults} - Room."numRequiredAdults", Room."numOptionalPeople")
                                ELSE 0
                            END
                            +
                            -- Price for children
                            CASE 
                                WHEN array_length(${paramChildren}::int[], 1) > 0 THEN
                                    (
                                        SELECT COALESCE(SUM(cp.price), 0)
                                        FROM unnest(${paramChildren}::int[]) AS child_age
                                        LEFT JOIN Children_Price cp ON cp."roomId" = Room.id 
                                                                    AND cp."tourId" = Tour.id
                                                                    AND child_age BETWEEN cp."ageFrom" AND cp."ageTo"
                                    )
                                ELSE 0
                            END
                        ) * 
                        -- Apply tour discount if available
                        CASE 
                            WHEN Tour.discount IS NOT NULL 
                            THEN (1 - Tour.discount::float)
                            ELSE 1
                        END)::int as "totalPrice"
                    FROM Property
                    INNER JOIN Room ON Property.id = Room."propertyId"
                    INNER JOIN Tour ON Property.id = Tour."propertyId"
                    WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                    AND Tour."startDate">${paramStartDate} 
                    AND Tour."startDate"<${endDate} 
                    AND Room."numRequiredAdults" <= ${paramNumAdults}
                    AND (${paramNumAdults} + COALESCE(array_length(${paramChildren}::int[], 1), 0)) <= (Room."numRequiredAdults" + Room."numOptionalPeople")
                    AND (Room."onlyOptionalChildren" = false OR ${paramNumAdults} <= Room."numRequiredAdults")
                    AND Tour."offer"=${paramOffer}::"Offer"
                    AND (array_length(${paramPropertyTypes}::"PropertyType"[], 1) IS NULL OR Property.type = ANY(${paramPropertyTypes}::"PropertyType"[]))
                    AND (array_length(${paramTransport}::"Transport"[], 1) IS NULL OR Tour.transport = ANY(${paramTransport}::"Transport"[]))
                    AND (${paramNumDays}::integer IS NULL OR Tour."numDays"=${paramNumDays}::integer) 
                    AND Property.stars>=${paramStars}
                ),
                MinPricePerProperty AS (
                    SELECT 
                        "propertyId",
                        MIN("totalPrice") AS "minPrice"
                    FROM RoomPriceCalculation
                    GROUP BY "propertyId"
                ),
                TourWithMinPrice AS (
                    SELECT DISTINCT ON (rpc."propertyId") 
                        rpc."propertyId",
                        rpc.discount
                    FROM RoomPriceCalculation rpc
                    INNER JOIN MinPricePerProperty mp ON rpc."propertyId" = mp."propertyId" AND rpc."totalPrice" = mp."minPrice"
                    ORDER BY rpc."propertyId", rpc."startDate" ASC
                )
                SELECT 
                    Property.id, Property.name, Property.type, Property.stars, 
                    Property.country, Property.location, Property.restaurant, Property.bar,
                    Property.gym, Property.parking, Property.spa, Property.pool, 
                    Property.wifi, Property.beach, Property."skiTrack", 
                    MIN(rpc."startDate") as "minStartDate", 
                    MAX(rpc."startDate") as "maxStartDate", 
                    mp."minPrice",
                    twmp.discount,
                    MIN(Agency."logoUrl") as "agencyLogoUrl", 
                    MIN(Image."imageUrl") as "imageUrl"
                FROM Property
                INNER JOIN RoomPriceCalculation rpc ON Property.id = rpc."propertyId"
                INNER JOIN MinPricePerProperty mp ON Property.id = mp."propertyId"
                LEFT JOIN TourWithMinPrice twmp ON Property.id = twmp."propertyId"
                INNER JOIN Agency ON Agency.id = Property."agencyId"
                INNER JOIN Image ON Property.id = Image."propertyId"
                WHERE mp."minPrice" BETWEEN ${paramPriceFrom} AND ${paramPriceTo}
                AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                GROUP BY Property.id, Property.name, Property.type, Property.stars, 
                         Property.country, Property.location, Property.restaurant, Property.bar,
                         Property.gym, Property.parking, Property.spa, Property.pool, 
                         Property.wifi, Property.beach, Property."skiTrack", mp."minPrice", twmp.discount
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