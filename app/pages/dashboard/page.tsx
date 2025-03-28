import { Prisma } from "@prisma/client";
import prisma from "../../lib/db";
import { getVendorId, isVendor } from "@/app/api/actions/auth";
import { redirect } from "next/navigation";
import { DashboardPost } from "@/app/lib/utils";
import DashboardStyle from "./dashboard-style";

export default async function Dashboard(props: { searchParams: Promise<{ page: number }> | undefined }) {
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
        OFFSET 20 * ${page - 1} LIMIT 20
    `
    ])
    if (numPosts.length == 0) {
        return <div>No posts found</div>
    }

    return (
        <DashboardStyle numPages={Number(numPosts[0].count) / 20} posts={posts} />
    );
}