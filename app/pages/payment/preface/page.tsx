import 'server-only'

import { PaymentParams } from "@/app/lib/utils"
import prisma from '@/app/lib/db'
import Style from './style'
import { Room_Type, Tour } from '@prisma/client'

export default async function PaymentPreface({ searchParams }: { searchParams: Promise<PaymentParams> | undefined }) {
    const params = await searchParams
    if (!params?.propertyId || !params?.tourId || !params?.roomId || !params?.numAdults) {
        return <></>
    }
    const numAdults: number = Number(params.numAdults)
    const children: number[] = params.children ? params.children.split(',').map(Number) : []
    const totalPrice: number | undefined = params.totalPrice ? Number(params.totalPrice) : undefined

    try {
        const [propertyName, tour, room] = await Promise.all([
            prisma.$queryRaw<{ name: string }[]>`
            SELECT name 
            FROM property 
            WHERE id = ${params.propertyId}::uuid
        `,
            prisma.$queryRaw<Tour[]>`
            SELECT *
            FROM tour 
            WHERE id = ${params.tourId}::uuid
        `,
            prisma.$queryRaw<Room_Type[]>`
            SELECT *
            FROM room_type 
            WHERE id = ${params.roomId}::uuid
            `
        ])

        return (
            <Style
                numAdults={numAdults}
                childrenArray={children}
                propertyName={propertyName[0].name}
                tour={tour[0]}
                room={room[0]}
                totalPrice={totalPrice}
            />
        )
    } catch (error) {
        console.error('Error in PaymentPreface: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}