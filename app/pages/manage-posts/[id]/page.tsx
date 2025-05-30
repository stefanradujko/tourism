import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { notFound } from 'next/navigation'
import { getUserId, validateUser } from '@/app/api/actions/auth'
import { Property, PropertyType, Role, Room_Type, Tour, Image } from '@prisma/client'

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
        additional_info: {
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
        ski_track: false,
        max_child_age: 0,
        agency_id: userId!
    }
    if (id == 'new') {
        return <Style paramProperty={emptyProperty} paramImages={[]} paramTours={[]} paramRooms={[]} />
    }

    try {
        const [property, images, tours, rooms] = await Promise.all([
            prisma.$queryRaw<Property[]>`
                SELECT Property.*
                FROM Property
                INNER JOIN Agency ON Property.agency_id = Agency.id
                WHERE Property.id=${id}::uuid AND Agency.user_id = ${userId}::uuid
            `,
            prisma.$queryRaw<Image[]>`
                SELECT *
                FROM Image
                WHERE property_id=${id}::uuid
            `,
            prisma.$queryRaw<Tour[]>`
                SELECT * 
                FROM Tour
                WHERE property_id=${id}::uuid
            `,
            prisma.$queryRaw<Room_Type[]>`
                SELECT *
                FROM Room_Type
                WHERE property_id = ${id}::uuid
            `
        ])
        for (const image of images) {
            image.image_url = '/' + image.image_url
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
