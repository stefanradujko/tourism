import 'server-only'

import prisma from '@/app/lib/db'
import { getUserId, validateUser } from '@/app/api/actions/auth'
import { notFound } from 'next/navigation'
import { DashboardPost } from '@/app/lib/utils'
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
        const [numPosts, posts] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*) 
        FROM Property
        INNER JOIN Agency ON Property.agency_id = Agency.id
        WHERE Agency.user_id = ${userId}::uuid
    `,
            prisma.$queryRaw<DashboardPost[]>`
        SELECT Property.id, Property.name, Property.type, Property.stars,
        Property.country, Property.location, Property.restaurant, Property.bar,
        Property.gym, Property.parking, Property.spa, Property.pool,
        Property.wifi, Property.beach, Property.ski_track,
        MIN(Image.image_url) as image_url
        FROM Property
        INNER JOIN Agency ON Property.agency_id = Agency.id
        INNER JOIN Image ON Property.id = Image.property_id
        WHERE Agency.user_id = ${userId}::uuid
        GROUP BY Property.id, Property.name, Property.type, Property.stars,
        Property.country, Property.location, Property.restaurant, Property.bar,
        Property.gym, Property.parking, Property.spa, Property.pool,
        Property.wifi, Property.beach, Property.ski_track
        OFFSET 15 * ${page - 1} LIMIT 15
    `
        ])

        return (
            <Style numPages={Number(numPosts[0].count) / 15} posts={posts} />
        )
    } catch (error) {
        console.error('Error in ManagePosts: ', error instanceof Error ? error.message : 'Unknown error')
        throw error
    }
}