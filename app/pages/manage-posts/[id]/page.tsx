import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { notFound } from 'next/navigation'
import { getUserId, validateUser } from '@/app/api/actions/auth'
import { Property, PropertyType, Role, Room, Tour, Image } from '@prisma/client'

export default async function ManagePost({ params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id
    const userRole = await validateUser()
    if (userRole != Role.VENDOR) {
        notFound()
    }
    const userId = await getUserId()

    const emptyProperty: Property = {
        id: '',
        name: '',
        country: '',
        location: '',
        description: {
            type: 'doc',
            content: []
        },
        additionalInfo: {
            type: 'doc',
            content: []
        },
        type: PropertyType.HOTEL,
        stars: 0,
        restaurant: false,
        bar: false,
        gym: false,
        parking: false,
        spa: false,
        pool: false,
        wifi: false,
        beach: false,
        skiTrack: false,
        games: false,
        agencyId: userId!
    }
    if (id == 'new') {
        return <Style paramProperty={emptyProperty} paramImages={[]} paramTours={[]} paramRooms={[]} />
    }

    try {
        const [property, images, tours, rooms] = await Promise.all([
            prisma.$queryRaw<Property[]>`
                SELECT Property.id, Property.name, Property.country, Property.location, Property.description, Property."additionalInfo", Property.type, Property.stars, Property.restaurant, Property.bar, Property.gym, Property.parking, Property.spa, Property.pool, Property.wifi, Property.beach, Property."skiTrack"
                FROM Property
                INNER JOIN Agency ON Property."agencyId" = Agency.id
                WHERE Property.id=${id}::uuid AND Agency."userId" = ${userId}::uuid
            `,
            prisma.$queryRaw<Image[]>`
                SELECT id, "imageUrl"
                FROM Image
                WHERE "propertyId"=${id}::uuid
            `,
            prisma.$queryRaw<Tour[]>`
                SELECT id, "startDate", "numDays", transport, "mealPlan", discount, offer
                FROM Tour
                WHERE "propertyId"=${id}::uuid
            `,
            //remove tourid from room
            prisma.$queryRaw<Room[]>`
                SELECT id, name, "numSingleBeds", "numDoubleBeds", "numSofaBeds", size, balcony, "airCondition", fridge, kitchen, "privateBathroom", tv, "numRequiredAdults", "numOptionalPeople", "onlyOptionalChildren"
                FROM Room
                WHERE "propertyId" = ${id}::uuid
            `
        ])
        for (const image of images) {
            image.imageUrl = '/' + image.imageUrl
        }
        if (property.length == 0) {
            notFound()
        }
        return (
            <Style
                paramProperty={property[0]}
                paramImages={images}
                paramTours={tours}
                paramRooms={rooms}
            />
        )
    } catch (error) {
        console.error('Error in ManagePost: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
