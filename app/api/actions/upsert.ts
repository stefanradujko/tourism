'use server'

import { Property, Room_Type, Tour, Image, Child_Price, Price, Tour_Room } from '@prisma/client'
import prisma from '@/app/lib/db'
import { Prisma } from '@prisma/client'
import { validateUser, getUserId } from './auth'
import { Role } from '@prisma/client'
import { put, del } from '@vercel/blob'
import sharp from 'sharp'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function upsert({ property, rooms, tours, tourRooms, prices, childPrices }: { property: Property, rooms: Room_Type[], tours: Tour[], tourRooms: Tour_Room[], prices: Price[], childPrices: Child_Price[] }): Promise<{ success: boolean, error?: string }> {
    try {
        const role = await validateUser()
        if (role !== Role.VENDOR) {
            return { success: false, error: 'Unauthorized: Nemate potrebne dozvole za dodavanje/menjanje!' }
        }
        const userId = await getUserId()
        if (!userId) {
            return { success: false, error: 'Unauthorized' }
        }
        // Check if the property.agency_id belongs to the current user
        const agency = await prisma.agency.findFirst({ where: { id: property.agency_id, user_id: userId } })
        if (!agency) {
            return { success: false, error: 'Unauthorized: Nemate pristup ovoj agenciji!' }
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
            })
            const savedPropertyId = upsertedProperty.id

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
            ])

            // Delete and recreate related Tour_Room
            if (tours.length > 0) {
                await tx.tour_Room.deleteMany({ where: { tour_id: { in: tours.map(t => t.id) } } })
            }
            if (tourRooms.length > 0) {
                await tx.tour_Room.createMany({ data: tourRooms })
            }

            // Filter prices and childPrices before insertion
            // Build a map from tour_room_id to tour and transport flags
            const tourRoomMap = new Map(tourRooms.map(tr => [tr.id, tr.tour_id]))
            const tourMap = new Map(tours.map(t => [t.id, t]))
            const filteredPrices = prices.filter(price => {
                const tourId = tourRoomMap.get(price.tour_room_id)
                if (!tourId) return false
                const tour = tourMap.get(tourId)
                if (!tour) return false
                // Check transport type
                if (
                    (price.transport_type === 'BUS' && !tour.transport_bus) ||
                    (price.transport_type === 'PLANE' && !tour.transport_plane) ||
                    (price.transport_type === 'OWN' && !tour.transport_own)
                ) {
                    return false
                }
                // Check price fields
                const allNullOrZero =
                    (price.base_price == null || price.base_price === 0) &&
                    (price.fixed_room_price == null || price.fixed_room_price === 0) &&
                    (price.sofa_adult_price == null || price.sofa_adult_price === 0) &&
                    (price.single_adult_price == null || price.single_adult_price === 0)
                if (allNullOrZero) return false
                return true
            })
            const filteredChildPrices = childPrices.filter(childPrice => {
                const tourId = tourRoomMap.get(childPrice.tour_room_id)
                if (!tourId) return false
                const tour = tourMap.get(tourId)
                if (!tour) return false
                if (
                    (childPrice.transport_type === 'BUS' && !tour.transport_bus) ||
                    (childPrice.transport_type === 'PLANE' && !tour.transport_plane) ||
                    (childPrice.transport_type === 'OWN' && !tour.transport_own)
                ) {
                    return false
                }
                if (childPrice.price === 0) return false
                return true
            })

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
                ])
            }
        })
        return { success: true }
    } catch (error) {
        console.log('Error in upsert:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
}

export async function upsertImages({ images, property }: { images: Image[], property: Property }): Promise<{ success: boolean, error?: string }> {
    try {
        const role = await validateUser()
        if (role !== Role.VENDOR) {
            return { success: false, error: 'Unauthorized: Nemate potrebne dozvole za dodavanje/menjanje!' }
        }
        const userId = await getUserId()
        if (!userId) {
            return { success: false, error: 'Unauthorized' }
        }
        const agency = await prisma.agency.findFirst({ where: { id: property.agency_id, user_id: userId } })
        if (!agency) {
            return { success: false, error: 'Unauthorized: Nemate pristup ovoj agenciji!' }
        }

        await prisma.$transaction(async (tx) => {
            const existingImages = await tx.image.findMany({
                where: { property_id: property.id }
            })

            // Find images to delete (in existing but not in new images)
            const newImageIds = new Set(images.map(img => img.id))
            const imagesToDelete = existingImages.filter(img => !newImageIds.has(img.id))

            // Find images to add (in new images but not in existing)
            const existingImageIds = new Set(existingImages.map(img => img.id))
            const imagesToAdd = images.filter(img => !existingImageIds.has(img.id))

            // Bulk delete old images from Vercel Blob
            if (imagesToDelete.length > 0) {
                try {
                    const urlsToDelete = imagesToDelete.map(img => img.image_url)
                    await del(urlsToDelete) // del() supports array of URLs for bulk deletion
                } catch (error) {
                    console.error('Error deleting blobs:', error)
                    // Continue with deletion even if blob deletion fails
                }

                // Bulk delete images from database
                await tx.image.deleteMany({
                    where: {
                        id: { in: imagesToDelete.map(img => img.id) },
                        property_id: property.id
                    }
                })
            }

            // Bulk upload new images to Vercel Blob and prepare database records
            if (imagesToAdd.length > 0) {
                try {
                    // Process all uploads in parallel
                    const uploadPromises = imagesToAdd.map(async (image) => {
                        // Extract the base64 data and convert to binary
                        const base64Data = image.image_url.split(',')[1]
                        const originalBuffer = Buffer.from(base64Data, 'base64')

                        // Compress the image using Sharp
                        const compressedBuffer = await sharp(originalBuffer)
                            .resize(1920, 1080, {
                                fit: 'inside',
                                withoutEnlargement: true
                            }) // Max dimensions while maintaining aspect ratio
                            .jpeg({
                                quality: 60, // High quality but compressed
                                progressive: true // Better loading experience
                            })
                            .toBuffer()

                        // Generate a unique filename
                        const filename = `${property.id}/${image.id}.jpg` // Always use .jpg after compression

                        // Upload compressed image to Vercel Blob
                        const blob = await put(filename, compressedBuffer, {
                            access: 'public',
                            contentType: 'image/jpeg',
                        })

                        return {
                            id: image.id,
                            image_url: blob.url,
                            property_id: property.id
                        }
                    })

                    // Wait for all uploads to complete
                    const uploadedImages = await Promise.all(uploadPromises)

                    // Bulk insert into database
                    await tx.image.createMany({
                        data: uploadedImages
                    })
                } catch (error) {
                    console.error('Error uploading images:', error)
                    throw new Error(`Failed to upload images: ${error instanceof Error ? error.message : 'Unknown error'}`)
                }
            }
        })

        return { success: true }
    } catch (error) {
        console.error('Error in upsertImages:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
}