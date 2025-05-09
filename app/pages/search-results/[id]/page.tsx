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
    const numAdults: number = parseInt(propertyParams?.numAdults || '2')
    const children: number[] = propertyParams?.children ? propertyParams.children.split(',').map(Number) : []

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
                       Property.description, Property.additional_info, Property.type, Property.stars, Property.restaurant, Property.bar, Property.gym, Property.parking, Property.spa, Property.pool, Property.wifi, Property.beach, Property.ski_track, Agency.logo_url as agency_logo_url, Agency.name as agency_name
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
                SELECT *
                FROM Tour
                WHERE Tour.property_id=${id}::uuid
                AND Tour.start_date>${startDate} 
                AND Tour.start_date<${endDate}
                AND Tour.offer=${offer}::Offer
            `,
            // TODO: Refactor after tour/room relations are implemented
            prisma.$queryRaw<RoomAggregate[]>`
                SELECT Room.id, Room.name, Room.single_beds, Room.double_beds, 
                       Room.sofa_beds, Room.size, Room.balcony, Room.air_condition, 
                       Room.fridge, Room.kitchen, Room.private_bathroom, Room.tv, Tour.id as tour_id
                FROM Room
                CROSS JOIN Tour
                WHERE Room.property_id = ${id}::uuid
                AND Tour.property_id = ${id}::uuid
                AND Tour.id IN (
                    SELECT Tour.id 
                    FROM Tour 
                    WHERE Tour.property_id = ${id}::uuid 
                    AND Tour.start_date > ${startDate} 
                    AND Tour.start_date < ${endDate} 
                    AND Tour.offer = ${offer}::Offer
                )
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
                childrenArray={children} />
        )
    } catch (error) {
        console.error('Error in SearchResult: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}