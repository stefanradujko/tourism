'use server'

import { Property, Room_Type, Tour, Image, Child_Price, Price, Tour_Room } from '@prisma/client'
import prisma from '@/app/lib/db'
import { Prisma } from '@prisma/client'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function upsert({ property, rooms, tours, images, tourRooms, prices, childPrices }: { property: Property, rooms: Room_Type[], tours: Tour[], images: Image[], tourRooms: Tour_Room[], prices: Price[], childPrices: Child_Price[] }): Promise<{ success: boolean, error?: string }> {
    try {
        await prisma.$transaction(async (tx) => {
            // Upsert property first and get the ID
            const upsertedProperty = await tx.property.upsert({
                where: { id: property.id },
                update: {
                    name: property.name,
                    country: property.country,
                    location: property.location,
                    description: property.description as Prisma.InputJsonValue,
                    additional_info: property.additional_info as Prisma.InputJsonValue,
                    type: property.type,
                    stars: property.stars,
                    max_child_age: property.max_child_age,
                    restaurant: property.restaurant,
                    bar: property.bar,
                    gym: property.gym,
                    parking: property.parking,
                    spa: property.spa,
                    pool: property.pool,
                    wifi: property.wifi,
                    beach: property.beach,
                    ski_track: property.ski_track,
                    agency_id: property.agency_id,
                    map_latitude: property.map_latitude,
                    map_longitude: property.map_longitude,
                },
                create: {
                    id: property.id,
                    name: property.name,
                    country: property.country,
                    location: property.location,
                    description: property.description as Prisma.InputJsonValue,
                    additional_info: property.additional_info as Prisma.InputJsonValue,
                    type: property.type,
                    stars: property.stars,
                    max_child_age: property.max_child_age,
                    restaurant: property.restaurant,
                    bar: property.bar,
                    gym: property.gym,
                    parking: property.parking,
                    spa: property.spa,
                    pool: property.pool,
                    wifi: property.wifi,
                    beach: property.beach,
                    ski_track: property.ski_track,
                    agency_id: property.agency_id,
                    map_latitude: property.map_latitude,
                    map_longitude: property.map_longitude,
                }
            });
            const savedPropertyId = upsertedProperty.id;

            // Delete and recreate related Room_Type
            await tx.room_Type.deleteMany({ where: { property_id: savedPropertyId } });
            if (rooms.length > 0) {
                await tx.room_Type.createMany({ data: rooms.map(room => ({ ...room, property_id: savedPropertyId })) });
            }

            // Delete and recreate related Tour
            await tx.tour.deleteMany({ where: { property_id: savedPropertyId } });
            if (tours.length > 0) {
                await tx.tour.createMany({ data: tours.map(tour => ({
                    ...tour,
                    property_id: savedPropertyId,
                    additional_costs: (tour.additional_costs ?? undefined) as Prisma.InputJsonValue | undefined,
                })) });
            }

            // Delete and recreate related Image
            // await tx.image.deleteMany({ where: { property_id: savedPropertyId } });
            // if (images.length > 0) {
            //     await tx.image.createMany({ data: images.map(image => ({ ...image, property_id: savedPropertyId })) });
            // }

            // Delete and recreate related Tour_Room
            if (tours.length > 0) {
                await tx.tour_Room.deleteMany({ where: { tour_id: { in: tours.map(t => t.id) } } });
            }
            if (tourRooms.length > 0) {
                await tx.tour_Room.createMany({ data: tourRooms });
            }

            // Delete and recreate related Price
            if (tourRooms.length > 0) {
                await tx.price.deleteMany({ where: { tour_room_id: { in: tourRooms.map(tr => tr.id) } } });
            }
            if (prices.length > 0) {
                await tx.price.createMany({ data: prices });
            }

            // Delete and recreate related Child_Price
            if (tourRooms.length > 0) {
                await tx.child_Price.deleteMany({ where: { tour_room_id: { in: tourRooms.map(tr => tr.id) } } });
            }
            if (childPrices.length > 0) {
                await tx.child_Price.createMany({ data: childPrices });
            }
        });
        return { success: true };
    } catch (error) {
        console.log('Error in upsert:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}