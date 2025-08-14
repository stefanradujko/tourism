import 'server-only'

import prisma from '@/app/lib/db'
import { PropertyAggregate, RoomAggregate, PropertyParams, ImageBasics } from '@/app/lib/utils'
import Style from './style'
import { notFound } from 'next/navigation'
import { Tour, Prisma } from '@prisma/client'
import { getChildPriceCalculationsSQL, getTotalPriceSQL } from '@/app/lib/price'

export default async function SearchResult({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<PropertyParams> | undefined }) {
    const id: string = (await params).id
    const propertyParams = await searchParams
    const startDate: Date = new Date(propertyParams?.startDate || new Date())

    const endDate: Date = new Date(startDate)
    endDate.setDate(startDate.getDate() + 60)

    let babyPresent: boolean = false

    const mapChildArray = () => {
        const array = propertyParams?.children ? propertyParams.children.split(',').map(Number) : []
        for (const child of array) {
            if (isNaN(child) || child < 0 || child > 17) {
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
        const priceCTEs = getChildPriceCalculationsSQL({ childrenAgeArray, babyPresent })
        const totalPriceExpr = getTotalPriceSQL({ numAdults, numChildren })

        const [property, images, tours, rooms] = await Promise.all([
            prisma.$queryRaw<PropertyAggregate[]>`
                SELECT Property.id, Property.name, COALESCE(Country.name, '') as country, Location.name as location, Property.address,
                       Property.description, Property.additional_info, Property.type, Property.stars, Property.restaurant, Property.bar, Property.gym, Property.parking, Property.spa, Property.pool, Property.wifi, Property.beach, Property.ski_track, Agency.logo_url as agency_logo_url, Agency.name as agency_name, Agency.cancellation_policy, Property.map_latitude, Property.map_longitude
                FROM Property
                JOIN Agency on Agency.id=Property.agency_id
                JOIN Location ON Property.location_id = Location.id
                LEFT JOIN Country ON Location.country_id = Country.id
                WHERE Property.id=${id}::uuid
            `,
            prisma.$queryRaw<ImageBasics[]>`
                SELECT Image.id,Image.image_url
                FROM Image
                WHERE Image.property_id=${id}::uuid
            `,
            prisma.$queryRaw<Tour[]>`
                SELECT *
                FROM Tour
                WHERE Tour.property_id=${id}::uuid
                AND Tour.start_date>${startDate} 
                AND Tour.start_date<${endDate}
                AND(Tour.transport_bus IS TRUE OR Tour.transport_plane IS TRUE OR Tour.transport_own IS TRUE)
                ORDER BY Tour.start_date
            `,
            prisma.$queryRaw<RoomAggregate[]>(
                Prisma.sql`
                    ${priceCTEs}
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
                        Tour_Room.num_rooms,
                        ${Prisma.raw(totalPriceExpr)} as total_price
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
                        child_counts.exceeding_count,
                        Tour_Room.num_rooms
                `
            )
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