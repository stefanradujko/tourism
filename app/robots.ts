import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/api/',
                    '/_next/',
                    '/pages/auth/',
                    '/pages/manage-posts/',
                    '/pages/reservations/',
                    '/pages/payment/',
                    '/pages/legal/',
                ],
                crawlDelay: 1,
            },
            {
                userAgent: 'Googlebot',
                allow: '/',
                disallow: [
                    '/api/',
                    '/pages/auth/',
                    '/pages/manage-posts/',
                    '/pages/reservations/',
                    '/pages/payment/',
                    '/pages/legal/',
                ],
            }
        ],
        sitemap: 'https://pickandtravel.com/sitemap.xml',
        host: 'https://pickandtravel.com',
    }
}
