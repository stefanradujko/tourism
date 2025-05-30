import 'server-only'

import prisma from '@/app/lib/db'
import { getUserId, validateUser } from '@/app/api/actions/auth'
import { notFound } from 'next/navigation'
import { DashboardPost, NumRoomsPerTour } from '@/app/lib/utils'
import Style from './style'
import { Role } from '@prisma/client'

export default async function ManagePosts({ searchParams }: { searchParams: Promise<{ page: string }> | undefined }) {
    const params = await searchParams
    const page = Number(params?.page) || 1

    const userRole = await validateUser()
    if (userRole != Role.VENDOR) {
        notFound()
    }
    const userId = await getUserId()

    try {
        const [numPosts, posts, numRoomsPerTour] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
                SELECT COUNT(*) 
                FROM Property
                INNER JOIN Agency ON Property.agency_id = Agency.id
                WHERE Agency.user_id = ${userId}::uuid
            `,
            prisma.$queryRaw<DashboardPost[]>`
                SELECT Property.id, Property.name, Property.type, Property.stars,
                Property.country, Property.location, MIN(Image.image_url) as image_url
                FROM Property
                INNER JOIN Agency ON Property.agency_id = Agency.id
                INNER JOIN Image ON Property.id = Image.property_id
                WHERE Agency.user_id = ${userId}::uuid
                GROUP BY Property.id, Property.name, Property.type, Property.stars,
                Property.country, Property.location
                OFFSET 15 * ${page - 1} LIMIT 15
            `,
            prisma.$queryRaw<NumRoomsPerTour[]>`
                WITH RankedTours AS (
                    SELECT Tour.start_date, Tour.end_date, Tour.property_id, 
                           SUM(Tour_Room.num_rooms) as num_rooms,
                           ROW_NUMBER() OVER (PARTITION BY Tour.property_id ORDER BY Tour.start_date ASC) as rn
                    FROM Tour
                    INNER JOIN Tour_Room ON Tour.id = Tour_Room.tour_id
                    INNER JOIN Property ON Tour.property_id = Property.id
                    INNER JOIN Agency ON Property.agency_id = Agency.id
                    WHERE Tour.start_date > NOW()
                    AND Agency.user_id = ${userId}::uuid
                    GROUP BY Tour.start_date, Tour.end_date, Tour.property_id
                )
                SELECT start_date, end_date, property_id, num_rooms
                FROM RankedTours
                WHERE rn < 5
            `
        ])

        return (
            <Style numPages={Number(numPosts[0].count) / 15} posts={posts} numRoomsPerTour={numRoomsPerTour} />
        )
    } catch (error) {
        console.error('Error in ManagePosts: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}