import 'server-only'

import prisma from '@/app/lib/db'
import { RoomAggregate, PropertyParams, ImageBasics, PropertyWithLocationData } from '@/app/lib/utils'
import Style from './style'
import { notFound } from 'next/navigation'
import { Tour, Prisma, Agency } from '@prisma/client'
import { getChildPriceCalculationsSQL, getTotalPriceSQL } from '@/app/lib/price'
import dayjs from 'dayjs'
import { Metadata } from 'next'
import { getLodgingBusinessSchema } from '@/app/lib/structured-data'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const id: string = (await params).id

    try {
        const [property, agency] = await Promise.all([
            prisma.$queryRaw<{ name: string }[]>`
                SELECT Property.name
                FROM Property
                WHERE Property.id=${id}::uuid
            `,
            prisma.$queryRaw<{ name: string }[]>`
                SELECT Agency.name
                FROM Agency
                INNER JOIN Property ON Property.agency_id=Agency.id
                WHERE Property.id=${id}::uuid
            `
        ])

        if (!property.length) {
            return {
                title: 'Smeštaj Nije Pronađen',
                description: 'Traženi smeštaj nije pronađen na našoj platformi.'
            }
        }

        return {
            title: `${property[0].name} - ${agency[0].name}`,
            description: `${property[0].name} - ${agency[0].name}. Pogledajte dostupne termine, cene i sobe.`,
            keywords: [
                property[0].name.toLowerCase(),
                `${property[0].name.toLowerCase()} ${agency[0].name.toLowerCase()}`,
            ]
        }
    } catch (error) {
        console.error('Error generating metadata:', error)
        return {
            title: 'Smeštaj',
            description: 'Pogledajte detalje smeštaja i rezervišite putovanje.'
        }
    }
}


export default async function SearchResult({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<PropertyParams> | undefined }) {
    const id: string = (await params).id
    const propertyParams = await searchParams
    const afterTomorrow = dayjs().startOf('day').add(2, 'day')
    const requestedStartDate = dayjs(propertyParams?.startDate || new Date()).startOf('day')

    const startDate = requestedStartDate.isBefore(afterTomorrow) ? afterTomorrow : requestedStartDate
    const endDate = startDate.add(2, 'month')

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

        const [agency, property, images, tours, rooms] = await Promise.all([
            prisma.$queryRaw<Agency[]>`
                SELECT *
                FROM Agency
                INNER JOIN Property ON Property.agency_id=Agency.id
                WHERE Property.id=${id}::uuid
            `,
            prisma.$queryRaw<PropertyWithLocationData[]>`
                SELECT Property.*, COALESCE(Country.name, '') as country, Location.name as location
                FROM Property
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
                AND Tour.start_date>=${startDate.toDate()}
                AND Tour.start_date<${endDate.toDate()}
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
                    AND Tour.start_date>=${startDate.toDate()}
                    AND Tour.start_date < ${endDate.toDate()}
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

        const imageUrls = images.map(img => img.image_url)

        const lodgingSchema = getLodgingBusinessSchema(
            property[0],
            imageUrls
        )


        return (
            <>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(lodgingSchema)
                    }}
                />

                <Style
                    property={property[0]}
                    agency={agency[0]}
                    images={images}
                    tours={tours}
                    rooms={rooms}
                    numAdults={numAdults}
                    childrenArray={childrenAgeArray} />
            </>
        )
    } catch (error) {
        console.error('Error in SearchResult: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}