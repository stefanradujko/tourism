import 'server-only'

import prisma from '@/app/lib/db'
import Style from './style'
import { validateUser } from '@/app/api/actions/auth'
import { Property, Role, Room_Type, Tour, Image, Tour_Room, Price, Child_Price } from '@prisma/client'
import { createEmptyProperty } from '@/app/lib/utils'
import { notFound, redirect } from 'next/navigation'

export default async function ManagePost({ params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id
    const user = await validateUser()
    if (!user || user.role != Role.VENDOR) {
        redirect('/pages/auth/login')
    }
    if (id == 'new') {
        // Get the agency_id for the current user
        const agencyResult = await prisma.$queryRaw<{ id: string }[]>`
            SELECT id FROM Agency WHERE user_id = ${user.id}::uuid
        `
        const agencyId = agencyResult[0]?.id
        const emptyProperty: Property = createEmptyProperty(agencyId)
        return <Style
            paramProperty={emptyProperty}
            paramImages={[]}
            paramTours={[]}
            paramRooms={[]}
            paramTourRooms={[]}
            paramPrices={[]}
            paramChildPrices={[]}
            locationData={[]}
        />
    }

    try {
        const [property, images, tours, rooms, tourRooms, prices, childPrices, locationData] = await Promise.all([
            prisma.$queryRaw<Property[]>`
                SELECT Property.*
                FROM Property
                JOIN Agency ON Property.agency_id = Agency.id
                JOIN Location ON Property.location_id = Location.id
                LEFT JOIN Country ON Location.country_id = Country.id
                WHERE Property.id=${id}::uuid AND Agency.user_id = ${user.id}::uuid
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
                ORDER BY start_date ASC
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
            `,
            prisma.$queryRaw<{ id: string, value: string, country_id: string | null, country_name: string | null }[]>`
                SELECT
                    Location.id,
                    Location.name as value,
                    Location.country_id,
                    COALESCE(Country.name, '') as country_name
                FROM Location
                LEFT JOIN Country ON Location.country_id = Country.id
                JOIN Property ON Location.id = Property.location_id
                WHERE Property.id = ${id}::uuid
            `
        ])

        if (property.length == 0) {
            notFound()
        }

        return (
            <Style
                paramProperty={property[0]}
                paramImages={images}
                paramTours={tours}
                paramRooms={rooms}
                paramTourRooms={tourRooms}
                paramPrices={prices}
                paramChildPrices={childPrices}
                locationData={locationData}
            />
        )
    } catch (error) {
        console.error('Error in ManagePost: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}
