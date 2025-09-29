import { PropertyWithLocationData } from './utils'
import { Agency } from '@prisma/client'

export interface OrganizationSchema {
    '@context': 'https://schema.org'
    '@type': 'Organization' | 'TravelAgency'
    name: string
    url: string
    logo?: string
    description?: string
    contactPoint?: {
        '@type': 'ContactPoint'
        telephone: string
        email: string
        contactType: string
        areaServed: string
        availableLanguage: string[]
    }
    address?: {
        '@type': 'PostalAddress'
        addressCountry: string
        addressLocality?: string
    }
    sameAs?: string[]
}

export interface LodgingBusinessSchema {
    '@context': 'https://schema.org'
    '@type': 'LodgingBusiness'
    name: string
    description?: string
    image?: string[]
    address: {
        '@type': 'PostalAddress'
        streetAddress: string
        addressLocality: string
        addressCountry: string
    }
    geo: {
        '@type': 'GeoCoordinates'
        latitude: number
        longitude: number
    }
    starRating?: {
        '@type': 'Rating'
        ratingValue: number
        bestRating: number
    }
    url?: string
}

export function getMainOrganizationSchema(): OrganizationSchema {
    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Pick and Travel',
        url: 'https://pickandtravel.com',
        logo: 'https://pickandtravel.com/proprietery/logo.png',
        description: 'Izaberite agencijsko putovanje brže i lakše nego ikad. Nudimo jedinu platformu za pretragu i rezervaciju agencijskih putovanja u Srbiji.',
        contactPoint: {
            '@type': 'ContactPoint',
            telephone: '+381-60-707-1019',
            email: 'info@runotech.com',
            contactType: 'customer service',
            areaServed: 'RS',
            availableLanguage: ['Serbian']
        },
        address: {
            '@type': 'PostalAddress',
            addressCountry: 'RS',
            addressLocality: 'Belgrade'
        },
        sameAs: [
            'https://www.instagram.com/pick.and.travel',
            'https://www.tiktok.com/@pick.and.travel'
        ]
    }
}

export function getTravelAgencySchema(agency: Agency): OrganizationSchema {
    return {
        '@context': 'https://schema.org',
        '@type': 'TravelAgency',
        name: agency.name,
        url: agency.website,
        logo: agency.logo_url,
        description: typeof agency.description === 'string' ? agency.description : JSON.stringify(agency.description),
        contactPoint: {
            '@type': 'ContactPoint',
            telephone: agency.phone,
            email: agency.email,
            contactType: 'customer service',
            areaServed: 'RS',
            availableLanguage: ['Serbian']
        }
    }
}

export function getLodgingBusinessSchema(
    property: PropertyWithLocationData,
    images: string[] = []
): LodgingBusinessSchema {
    return {
        '@context': 'https://schema.org',
        '@type': 'LodgingBusiness',
        name: property.name,
        description: JSON.stringify(property.description),
        image: images,
        address: {
            '@type': 'PostalAddress',
            streetAddress: property.address,
            addressLocality: property.location,
            addressCountry: property.country || 'Unknown'
        },
        geo: {
            '@type': 'GeoCoordinates',
            latitude: property.map_latitude,
            longitude: property.map_longitude
        },
        starRating: property.stars > 0 ? {
            '@type': 'Rating',
            ratingValue: property.stars,
            bestRating: 5
        } : undefined,
        url: `https://pickandtravel.com/pages/search-results/${property.id}`
    }
}