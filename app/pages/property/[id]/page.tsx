import prisma from '@/app/lib/db'
import { PropertyAggregate, RoomAggregate, PropertyParams, ImageBasics } from '@/app/lib/utils'
import Style from './style'
import { notFound } from 'next/navigation'
import { Tour } from '@prisma/client'

export default async function PropertyDetails({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<PropertyParams> | undefined }) {
    const id: string = (await params).id
    const offer: string = (await searchParams)?.offer || 'STANDARD'
    const startDate: Date = new Date((await searchParams)?.startDate || new Date())
    const numAdults: number = parseInt((await searchParams)?.numAdults || '1')
    const children: number[] = (await searchParams)?.children?.split(',').map(Number) || []

    // if (isNaN(startDate.getTime()) || isNaN(numAdults) || numAdults < 1) {
    //     return <></>
    // }
    // for (let child of children) {
    //     if (isNaN(child) || child < 0 || child > 14) {
    //         return <></>
    //     }
    // }

    const endDate: Date = new Date(startDate)
    endDate.setDate(startDate.getDate() + 60)

    try {
        const [property, images, tours, rooms] = await Promise.all([
            prisma.$queryRaw<PropertyAggregate[]>`
                SELECT Property.id, Property.name, Property.country, Property.location, 
                       Property.description, Property."additionalInfo", Property.type, Property.stars, Property.restaurant, Property.bar, Property.gym, Property.parking, Property.spa, Property.pool, Property.wifi, Property.beach, Property."skiTrack",
                       Agency.phone as "agencyPhone", Agency."logoUrl" as "agencyLogoUrl"
                FROM Property
                INNER JOIN Agency on Agency.id=Property."agencyId"
                WHERE Property.id=${id}::uuid
            `,
            prisma.$queryRaw<ImageBasics[]>`
                SELECT Image.id,Image."imageUrl"
                FROM Image
                WHERE Image."propertyId"=${id}::uuid
            `,
            prisma.$queryRaw<Tour[]>`
                SELECT Tour.id, Tour."startDate", Tour."numDays", Tour.transport, 
                       Tour."mealPlan", Tour.discount
                FROM Tour
                WHERE Tour."propertyId"=${id}::uuid
                AND Tour."startDate">${startDate} 
                AND Tour."startDate"<${endDate}
                AND Tour.offer=${offer}::"Offer"
            `,
            prisma.$queryRaw<RoomAggregate[]>`
                SELECT Room.id, Tour.id as "tourId", Room.name, Room."numSingleBeds", Room."numDoubleBeds", 
                       Room."numSofaBeds", Room.size, Room.balcony, Room."airCondition", 
                       Room.fridge, Room.kitchen, Room."privateBathroom", Room.tv,
                       Room."numRequiredAdults", Room."numOptionalPeople", Room."onlyOptionalChildren",
                       CEIL((
                           -- Base price for required adults (multiply by number of required adults)
                           (SELECT ap."basePrice" FROM Adult_Price ap WHERE ap."roomId" = Room.id AND ap."tourId" = Tour.id) * Room."numRequiredAdults"
                           +
                           -- Additional price for extra adults (if allowed and needed)
                           CASE 
                               WHEN Room."onlyOptionalChildren" = false AND ${numAdults} > Room."numRequiredAdults" 
                               THEN (SELECT ap."additionalPrice" FROM Adult_Price ap WHERE ap."roomId" = Room.id AND ap."tourId" = Tour.id) 
                                    * LEAST(${numAdults} - Room."numRequiredAdults", Room."numOptionalPeople")
                               ELSE 0
                           END
                           +
                           -- Price for children
                           CASE 
                               WHEN array_length(${children}::int[], 1) > 0 THEN
                                   (
                                       SELECT COALESCE(SUM(cp.price), 0)
                                       FROM unnest(${children}::int[]) AS child_age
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
                       END
                    )::int as "totalPrice"
                FROM Room
                CROSS JOIN Tour
                WHERE Room."propertyId" = ${id}::uuid
                AND Tour."propertyId" = ${id}::uuid
                AND Tour.id IN (SELECT t.id FROM Tour t WHERE t."propertyId" = ${id}::uuid AND t."startDate" > ${startDate} AND t."startDate" < ${endDate} AND t.offer = ${offer}::"Offer")
                -- Room must accommodate at least the required adults
                AND Room."numRequiredAdults" <= ${numAdults}
                -- Total people (adults + children) must not exceed room capacity (required + optional)
                AND (${numAdults} + COALESCE(array_length(${children}::int[], 1), 0)) <= (Room."numRequiredAdults" + Room."numOptionalPeople")
                -- If room only allows children as optional people, check that extra adults don't exceed required adults
                AND (Room."onlyOptionalChildren" = false OR ${numAdults} <= Room."numRequiredAdults")
            `
        ]);

        if (!property.length || !images.length) {
            notFound()
        }

        return (
            <Style
                property={property[0]}
                images={images}
                tours={tours}
                rooms={rooms}
            />
        );
    } catch (error) {
        console.error('Error in PropertyDetails: ' + error)
        throw error
    }
}