import prisma from '@/app/lib/db'
import { getVendorId, isVendor } from '@/app/api/actions/auth'
import { redirect } from 'next/navigation'
import { DashboardPost } from '@/app/lib/utils'
import Style from './style'

export default async function VendorDashboard(props: { searchParams: Promise<{ page: number }> | undefined }) {
    const page = (await props.searchParams)?.page || 1

    const vendor = await isVendor()
    if (!vendor) {
        redirect('/pages/login')
    }

    const userId = await getVendorId()

    const [numPosts, posts] = await Promise.all([
        prisma.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*) 
        FROM Property
        INNER JOIN Agency ON Property."agencyId" = Agency.id
        WHERE Agency."userId" = ${userId}::uuid
    `,
        prisma.$queryRaw<DashboardPost[]>`
        SELECT Property.id, Property.name, Property.type, Property.stars,
        Property.country, Property.location, Property.restaurant, Property.bar,
        Property.gym, Property.parking, Property.spa, Property.pool,
        Property.wifi, Property.beach, Property."skiTrack",
        MIN(Image."imageUrl") as "imageUrl"
        FROM Property
        INNER JOIN Agency ON Property."agencyId" = Agency.id
        INNER JOIN Image ON Property.id = Image."propertyId"
        WHERE Agency."userId" = ${userId}::uuid
        GROUP BY Property.id, Property.name, Property.type, Property.stars,
        Property.country, Property.location, Property.restaurant, Property.bar,
        Property.gym, Property.parking, Property.spa, Property.pool,
        Property.wifi, Property.beach, Property."skiTrack"
        OFFSET 15 * ${page - 1} LIMIT 15
    `
    ])

    return (
        <Style numPages={Number(numPosts[0].count) / 15} posts={posts} />
    )
}