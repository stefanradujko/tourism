'use server'

import { Property, Room_Type, Tour, Image, Child_Price, Price, Tour_Room } from '@prisma/client'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function upsert({ property, rooms, tours, images, tourRooms, prices, childPrices }: { property: Property, rooms: Room_Type[], tours: Tour[], images: Image[], tourRooms: Tour_Room[], prices: Price[], childPrices: Child_Price[] }): Promise<string | undefined> {
    //optimize images, validate params, replace image urls
    return 'Unimplemented'
}
