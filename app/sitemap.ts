import { MetadataRoute } from 'next'
import prisma from '@/app/lib/db'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://pickandtravel.com'
    const currentDate = new Date()

    const properties: { id: string }[] = await prisma.property.findMany({
        select: { id: true },
        take: 1000, // Limit to prevent sitemap from being too large
    })

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: `${baseUrl}/pages/offers/summer`,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pages/offers/winter`,
            lastModified: currentDate,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pages/offers/new-year`,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pages/offers/cruise`,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/pages/offers/europe`,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pages/offers/world-wide`,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/pages/agencies`,
            changeFrequency: 'weekly',
            priority: 0.8,
        },
    ]

    // Generate dynamic routes for search results (property details)
    const propertyRoutes: MetadataRoute.Sitemap = properties.map((property) => ({
        url: `${baseUrl}/pages/search-results/${property.id}`,
        changeFrequency: 'yearly',
        priority: 0.7,
    }))

    return [...staticRoutes, ...propertyRoutes]
}
