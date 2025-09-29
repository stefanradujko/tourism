import 'server-only'

import prisma from '@/app/lib/db'
import { validateUser } from '@/app/api/actions/auth'
import { DashboardPost, NumRoomsPerTour } from '@/app/lib/utils'
import Style from './style'
import { Role } from '@prisma/client'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Vaši Oglasi',
}

export default async function ManagePosts({ searchParams }: { searchParams: Promise<{ page: string }> | undefined }) {
    const params = await searchParams
    const page = Number(params?.page) || 1

    const user = await validateUser()
    if (!user || user.role != Role.VENDOR) {
        redirect('/pages/auth/login')
    }

    try {
        const [numPosts, posts, numRoomsPerTour] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
                SELECT COUNT(*) 
                FROM Property
                JOIN Agency ON Property.agency_id = Agency.id
                WHERE Agency.user_id = ${user.id}::uuid
            `,
            prisma.$queryRaw<DashboardPost[]>`
                SELECT Property.id, Property.name, Property.stars,
                COALESCE(Country.name, '') as country, Location.name as location, MIN(Image.image_url) as image_url
                FROM Property
                JOIN Agency ON Property.agency_id = Agency.id
                JOIN Image ON Property.id = Image.property_id
                JOIN Location ON Property.location_id = Location.id
                LEFT JOIN Country ON Location.country_id = Country.id
                WHERE Agency.user_id = ${user.id}::uuid
                GROUP BY Property.id, Property.name, Property.stars,
                COALESCE(Country.name, ''), Location.name
                OFFSET 15 * ${page - 1} LIMIT 15
            `,
            prisma.$queryRaw<NumRoomsPerTour[]>`
                WITH RankedTours AS (
                    SELECT Tour.start_date, Tour.end_date, Tour.property_id, 
                           SUM(Tour_Room.num_rooms) as num_rooms,
                           ROW_NUMBER() OVER (PARTITION BY Tour.property_id ORDER BY Tour.start_date ASC) as rn
                    FROM Tour
                    JOIN Tour_Room ON Tour.id = Tour_Room.tour_id
                    JOIN Property ON Tour.property_id = Property.id
                    JOIN Agency ON Property.agency_id = Agency.id
                    WHERE Tour.start_date > NOW()
                    AND Agency.user_id = ${user.id}::uuid
                    GROUP BY Tour.start_date, Tour.end_date, Tour.property_id
                )
                SELECT start_date, end_date, property_id, num_rooms
                FROM RankedTours
                WHERE rn < 5
            `
        ])

        return (
            <Style numPages={Math.ceil(Number(numPosts[0].count) / 15)} posts={posts} numRoomsPerTour={numRoomsPerTour} />
        )
    } catch (error) {
        console.error('Error in ManagePosts: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}