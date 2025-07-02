'use server'

import { Property, Room_Type, Tour, Image, Child_Price, Price, Tour_Room } from '@prisma/client'
import prisma from '@/app/lib/db'
import { Prisma } from '@prisma/client'
import { validateUser, getUserId } from './auth'
import { Role } from '@prisma/client'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function upsert({ property, rooms, tours, images, tourRooms, prices, childPrices }: { property: Property, rooms: Room_Type[], tours: Tour[], images: Image[], tourRooms: Tour_Room[], prices: Price[], childPrices: Child_Price[] }): Promise<{ success: boolean, error?: string }> {
    try {
        const role = await validateUser();
        if (role !== Role.VENDOR) {
            return { success: false, error: 'Unauthorized: Nemate potrebne dozvole za dodavanje/menjanje!' };
        }
        const userId = await getUserId();
        if (!userId) {
            return { success: false, error: 'Unauthorized' };
        }
        // Check if the property.agency_id belongs to the current user
        const agency = await prisma.agency.findFirst({ where: { id: property.agency_id, user_id: userId } });
        if (!agency) {
            return { success: false, error: 'Unauthorized: Nemate pristup ovoj agenciji!' };
        }
        await prisma.$transaction(async (tx) => {
            // Upsert property first and get the ID
            const upsertedProperty = await tx.property.upsert({
                where: { id: property.id },
                update: {
                    name: property.name,
                    country: property.country,
                    location: property.location,
                    address: property.address,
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
                    address: property.address,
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

            // Parallel room and tour deletions and inserts
            await Promise.all([
                tx.room_Type.deleteMany({ where: { property_id: savedPropertyId } }),
                tx.tour.deleteMany({ where: { property_id: savedPropertyId } }),
                rooms.length > 0
                    ? tx.room_Type.createMany({ data: rooms.map(room => ({ ...room, property_id: savedPropertyId })) })
                    : Promise.resolve(),
                tours.length > 0
                    ? tx.tour.createMany({
                        data: tours.map(tour => ({
                            ...tour,
                            property_id: savedPropertyId,
                            additional_costs: (tour.additional_costs ?? undefined) as Prisma.InputJsonValue | undefined,
                        }))
                    })
                    : Promise.resolve(),
            ]);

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

            // Filter prices and childPrices before insertion
            // Build a map from tour_room_id to tour and transport flags
            const tourRoomMap = new Map(tourRooms.map(tr => [tr.id, tr.tour_id]));
            const tourMap = new Map(tours.map(t => [t.id, t]));
            const filteredPrices = prices.filter(price => {
                const tourId = tourRoomMap.get(price.tour_room_id);
                if (!tourId) return false;
                const tour = tourMap.get(tourId);
                if (!tour) return false;
                // Check transport type
                if (
                    (price.transport_type === 'BUS' && !tour.transport_bus) ||
                    (price.transport_type === 'PLANE' && !tour.transport_plane) ||
                    (price.transport_type === 'OWN' && !tour.transport_own)
                ) {
                    return false;
                }
                // Check price fields
                const allNullOrZero =
                    (price.base_price == null || price.base_price === 0) &&
                    (price.fixed_room_price == null || price.fixed_room_price === 0) &&
                    (price.sofa_adult_price == null || price.sofa_adult_price === 0) &&
                    (price.single_adult_price == null || price.single_adult_price === 0);
                if (allNullOrZero) return false;
                return true;
            });
            const filteredChildPrices = childPrices.filter(childPrice => {
                const tourId = tourRoomMap.get(childPrice.tour_room_id);
                if (!tourId) return false;
                const tour = tourMap.get(tourId);
                if (!tour) return false;
                if (
                    (childPrice.transport_type === 'BUS' && !tour.transport_bus) ||
                    (childPrice.transport_type === 'PLANE' && !tour.transport_plane) ||
                    (childPrice.transport_type === 'OWN' && !tour.transport_own)
                ) {
                    return false;
                }
                if (childPrice.price === 0) return false;
                return true;
            });

            // Parallel price and child price deletions and inserts
            if (tourRooms.length > 0 || prices.length > 0 || childPrices.length > 0) {
                await Promise.all([
                    tourRooms.length > 0
                        ? tx.price.deleteMany({ where: { tour_room_id: { in: tourRooms.map(tr => tr.id) } } })
                        : Promise.resolve(),
                    tourRooms.length > 0
                        ? tx.child_Price.deleteMany({ where: { tour_room_id: { in: tourRooms.map(tr => tr.id) } } })
                        : Promise.resolve(),
                    filteredPrices.length > 0
                        ? tx.price.createMany({ data: filteredPrices })
                        : Promise.resolve(),
                    filteredChildPrices.length > 0
                        ? tx.child_Price.createMany({ data: filteredChildPrices })
                        : Promise.resolve(),
                ]);
            }
        });
        return { success: true };
    } catch (error) {
        console.log('Error in upsert:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}