import 'server-only'

import prisma from '@/app/lib/db'
import { PropertyAggregate, RoomAggregate, PropertyParams, ImageBasics } from '@/app/lib/utils'
import Style from './style'
import { notFound } from 'next/navigation'
import { Tour } from '@prisma/client'

export default async function SearchResult({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<PropertyParams> | undefined }) {
    const id: string = (await params).id
    const propertyParams = await searchParams
    const offer: string = propertyParams?.offer || 'STANDARD'
    const startDate: Date = new Date(propertyParams?.startDate || new Date())

    const endDate: Date = new Date(startDate)
    endDate.setDate(startDate.getDate() + 60)

    let babyPresent: boolean = false

    const mapChildArray = () => {
        const array = propertyParams?.children ? propertyParams.children.split(',').map(Number) : []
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

    const numAdults = parseInt(propertyParams?.numAdults || '0')
    const childrenAgeArray: number[] = mapChildArray()
    const numChildren = childrenAgeArray.length
    const numPeople = numAdults + numChildren

    try {
        const [property, images, tours, rooms] = await Promise.all([
            prisma.$queryRaw<PropertyAggregate[]>`
                SELECT Property.id, Property.name, Property.country, Property.location, Property.address,
                       Property.description, Property.additional_info, Property.type, Property.stars, Property.restaurant, Property.bar, Property.gym, Property.parking, Property.spa, Property.pool, Property.wifi, Property.beach, Property.ski_track, Agency.logo_url as agency_logo_url, Agency.name as agency_name, Property.map_latitude, Property.map_longitude
                FROM Property
                INNER JOIN Agency on Agency.id=Property.agency_id
                WHERE Property.id=${id}::uuid
            `,
            prisma.$queryRaw<ImageBasics[]>`
                SELECT Image.id,Image.image_url
                FROM Image
                WHERE Image.property_id=${id}::uuid
            `,
            prisma.$queryRaw<Tour[]>`
                SELECT Tour.*
                FROM Tour
                JOIN Tour_Room ON Tour.id = Tour_Room.tour_id
                JOIN Price ON Tour_Room.id = Price.tour_room_id
                WHERE Tour.property_id=${id}::uuid
                AND Tour.start_date>${startDate} 
                AND Tour.start_date<${endDate}
                AND (${offer} = 'STANDARD' OR Tour.offer=${offer}::Offer)
                AND(
                    (Price.fixed_room_price IS NOT NULL AND Price.fixed_room_price != 0) OR
                    (Price.single_adult_price IS NOT NULL AND Price.single_adult_price != 0) OR
                    (Price.sofa_adult_price IS NOT NULL AND Price.sofa_adult_price != 0) OR
                    (Price.base_price IS NOT NULL AND Price.base_price != 0)
                )
                GROUP BY Tour.id
                ORDER BY Tour.start_date
            `,
            prisma.$queryRaw<RoomAggregate[]>`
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
                )
                SELECT 
                    Room_Type.id, 
                    Room_Type.name, 
                    Room_Type.single_beds, 
                    Room_Type.double_beds, 
                    Room_Type.sofa_beds, 
                    Room_Type.size, 
                    Room_Type.balcony, 
                    Room_Type.air_condition, 
                    Room_Type.fridge, 
                    Room_Type.kitchen, 
                    Room_Type.private_bathroom, 
                    Room_Type.tv, 
                    Tour.id as tour_id,
                    Price.transport_type,
                    
                    --Logic for price calculation
                    ROUND(
                        (
                            CASE 
                                --Logic for fixed room price
                                WHEN Price.fixed_room_price IS NOT NULL THEN Price.fixed_room_price
                                --Logic for single adult traveling
                                WHEN Price.single_adult_price IS NOT NULL AND ((${numAdults} = 1 AND ${numChildren} = 0) OR (child_counts.exceeding_count = 1 and ${numAdults} = 0))
                                    THEN Price.single_adult_price
                                ELSE
                                    CASE 
                                        --Logic for price when there are adults sleeping on sofa beds
                                        WHEN Price.sofa_adult_price IS NOT NULL AND ${numAdults} + child_counts.exceeding_count > 2 * Room_Type.double_beds + Room_Type.single_beds
                                            THEN Price.base_price * (Room_Type.double_beds * 2 + Room_Type.single_beds) + 
                                                Price.sofa_adult_price * (${numAdults} + child_counts.exceeding_count - Room_Type.double_beds * 2 - Room_Type.single_beds)
                                        --Logic for price when no adults are sleeping on sofa beds    
                                        ELSE Price.base_price * (${numAdults} + child_counts.exceeding_count)
                                    END + COALESCE(child_prices.child_total_price, 0) -- adding price for children
                            END
                        ) * (1 - COALESCE(Tour.discount, 0))
                    ) as total_price
                FROM Room_Type
                JOIN Tour_Room ON Room_Type.id = Tour_Room.room_id
                JOIN Tour ON Tour_Room.tour_id = Tour.id
                JOIN Price ON Price.tour_room_id = Tour_Room.id
                LEFT JOIN child_prices ON child_prices.tour_room_id = Tour_Room.id 
                    AND child_prices.transport = Price.transport_type
                JOIN child_counts ON child_counts.id = Room_Type.property_id
                WHERE Room_Type.property_id = ${id}::uuid
                AND Tour.start_date > ${startDate}
                AND Tour.end_date < ${endDate}
                AND (${offer} = 'STANDARD' OR Tour.offer = ${offer}::Offer)
                AND Tour_Room.num_rooms > 0
                AND (Room_Type.min_adults <= ${numAdults} + child_counts.exceeding_count AND Room_Type.max_adults >= ${numAdults} + child_counts.exceeding_count)
                AND (Room_Type.max_children >= ${numChildren} - child_counts.exceeding_count OR (Room_Type.max_children + 1 = ${numChildren} - child_counts.exceeding_count AND Room_Type.additional_baby AND ${babyPresent}))
                AND (Room_Type.capacity >= ${numPeople} OR
                    (Room_Type.capacity + 1 = ${numPeople} AND Room_Type.additional_baby AND ${babyPresent})
                )
                GROUP BY 
                    Room_Type.id, 
                    Room_Type.name, 
                    Room_Type.single_beds, 
                    Room_Type.double_beds, 
                    Room_Type.sofa_beds, 
                    Room_Type.size, 
                    Room_Type.balcony, 
                    Room_Type.air_condition, 
                    Room_Type.fridge, 
                    Room_Type.kitchen, 
                    Room_Type.private_bathroom, 
                    Room_Type.tv, 
                    Tour.id,
                    Price.transport_type,
                    Price.fixed_room_price,
                    Price.single_adult_price,
                    Price.sofa_adult_price,
                    Price.base_price,
                    child_prices.child_total_price,
                    child_counts.exceeding_count
            `
        ])


        if (!property.length || !images.length) {
            notFound()
        }
        return (
            <Style
                property={property[0]}
                images={images}
                tours={tours}
                rooms={rooms}
                numAdults={numAdults}
                childrenArray={childrenAgeArray} />
        )
    } catch (error) {
        console.error('Error in SearchResult: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}