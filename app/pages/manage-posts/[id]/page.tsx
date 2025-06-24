import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { notFound } from 'next/navigation'
import { getUserId, validateUser } from '@/app/api/actions/auth'
import { Property, Role, Room_Type, Tour, Image, Tour_Room, Price, Child_Price } from '@prisma/client'
import { createEmptyProperty } from '@/app/lib/utils'

export default async function ManagePost({ params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id
    const userRole = await validateUser()
    if (userRole != Role.VENDOR) {
        notFound()
    }
    const userId = await getUserId()

    if (id == 'new') {
        // Get the agency_id for the current user
        const agencyResult = await prisma.$queryRaw<{ id: string }[]>`
            SELECT id FROM Agency WHERE user_id = ${userId}::uuid
        `
        const agencyId = agencyResult[0]?.id
        const emptyProperty: Property = createEmptyProperty(agencyId)
        return <Style
            newProperty={true}
            paramProperty={emptyProperty}
            paramImages={[]}
            paramTours={[]}
            paramRooms={[]}
            paramTourRooms={[]}
            paramPrices={[]}
            paramChildPrices={[]}
        />
    }

    try {
        const [property, images, tours, rooms, tourRooms, prices, childPrices] = await Promise.all([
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
            `,
            prisma.$queryRaw<Tour_Room[]>`
                SELECT Tour_Room.*
                FROM Tour_Room
                INNER JOIN Tour ON Tour_Room.tour_id = Tour.id
                WHERE Tour.property_id = ${id}::uuid
            `,
            prisma.$queryRaw<Price[]>`
                SELECT Price.*
                FROM Price
                INNER JOIN Tour_Room ON Price.tour_room_id = Tour_Room.id
                INNER JOIN Tour ON Tour_Room.tour_id = Tour.id
                WHERE Tour.property_id = ${id}::uuid
            `,
            prisma.$queryRaw<Child_Price[]>`
                SELECT Child_Price.*
                FROM Child_Price
                INNER JOIN Tour_Room ON Child_Price.tour_room_id = Tour_Room.id
                INNER JOIN Tour ON Tour_Room.tour_id = Tour.id
                WHERE Tour.property_id = ${id}::uuid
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
                newProperty={false}
                paramProperty={property[0]}
                paramImages={images}
                paramTours={tours}
                paramRooms={rooms}
                paramTourRooms={tourRooms}
                paramPrices={prices}
                paramChildPrices={childPrices}
            />
        )
    } catch (error) {
        console.error('Error in ManagePost: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
