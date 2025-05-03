import { ReactElement } from 'react'
import { Dayjs } from 'dayjs'
import { JSONContent } from '@tiptap/react'

export function handleClickOutside(dropdownRef: React.RefObject<HTMLElement>, callback: () => void): () => void {
    const handleClick = (event: MouseEvent) => {
        if (dropdownRef.current != null && !dropdownRef.current.contains(event.target as Node)) {
            callback()
        }
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
}

export class CheckboxOption {
    value: Variable<boolean>
    label: string
    icon: ReactElement
    constructor(label: string, value: Variable<boolean>, icon: ReactElement) {
        this.label = label
        this.value = value
        this.icon = icon
    }
}

export class SelectOption<T = string> {
    value: T
    label: string
    icon?: ReactElement
    constructor(value: T, label: string, icon?: ReactElement) {
        this.value = value
        this.label = label
        this.icon = icon
    }
}

export class Variable<T> {
    get: T
    set: (value: T) => void
    constructor(get: T, set: (value: T) => void) {
        this.get = get
        this.set = set
    }
}

export type SearchBarParams = {
    location: string | null
    startDate: Dayjs | null
    numAdults: number
    children: number[]
}

export type PaymentParams = {
    propertyId: string | undefined
    tourId: string | undefined
    roomId: string | undefined
    numAdults: string | undefined
    children: string | undefined
}

export type PropertyParams = {
    offer: string | undefined
    location: string | undefined
    startDate: string | undefined
    numAdults: string | undefined
    children: string | undefined
}

export type SearchResultsParams = PropertyParams & {
    agency: string | undefined
    priceFrom: string | undefined
    priceTo: string | undefined
    numDays: string | undefined
    appartment: string | undefined
    hotel: string | undefined
    oneBed: string | undefined
    twoBeds: string | undefined
    threeBeds: string | undefined
    organizedTransport: string | undefined
    ownTransport: string | undefined
    stars: string | undefined
    sortBy: string | undefined
    page: string | undefined
}

export type SearchResultsPost = {
    id: string
    name: string
    type: string
    stars: number
    country: string
    location: string
    restaurant: boolean
    bar: boolean
    gym: boolean
    parking: boolean
    spa: boolean
    pool: boolean
    wifi: boolean
    beach: boolean
    skiTrack: boolean
    minStartDate: bigint
    maxStartDate: bigint
    minPrice: number
    discount: number | null
    agencyLogoUrl: string
    imageUrl: string
    agencyName: string
}

export type DashboardPost = {
    id: string
    name: string
    type: string
    stars: number
    country: string
    location: string
    restaurant: boolean
    bar: boolean
    gym: boolean
    parking: boolean
    spa: boolean
    pool: boolean
    wifi: boolean
    beach: boolean
    skiTrack: boolean
    imageUrl: string
}

export type LoginData = {
    email: string
    password: string
}

export type RegisterData = {
    email: string
    password: string
    repeated_password: string
}

export type Filters = {
    numStars: string
    priceFrom: string
    priceTo: string
    numDays: string
    agency: string
    organizedTransport: string
    ownTransport: string
    appartment: string
    hotel: string
    sortBy: string
}

export type AgencyBasics = {
    name: string
    logoUrl: string
}

export type ImageBasics = {
    id: string
    imageUrl: string
}

export type PropertyAggregate = {
    id: string
    name: string
    country: string
    location: string
    description: JSONContent
    additionalInfo: JSONContent
    type: string
    stars: number
    restaurant: boolean
    bar: boolean
    gym: boolean
    parking: boolean
    spa: boolean
    pool: boolean
    wifi: boolean
    beach: boolean
    skiTrack: boolean
    agencyLogoUrl: string
    agencyName: string
}

export type RoomAggregate = {
    id: string
    name: string
    numSingleBeds: number
    numDoubleBeds: number
    numSofaBeds: number
    size: number
    balcony: boolean
    airCondition: boolean
    fridge: boolean
    kitchen: boolean
    privateBathroom: boolean
    tv: boolean
    numRequiredAdults: number
    numOptionalPeople: number
    onlyOptionalChildren: boolean
    tourId: string
    totalPrice: number
}

export type UserRole = {
    id: string
    role: string
}

export type UserPassword = {
    id: string
    password: string
}

export type EmailData = {
    from: string
    to: string
    subject: string
    react: React.ReactElement
    html: string
    text: string
}

export type ReservationAggregate = {
    id: string
    createdAt: Date
    updatedAt: Date
    status: string
    offer: string
    numAdults: number
    children: string
    price: number
    propertyName: string
    roomName: string
    startDate: Date
    numDays: number
    transport: string
    agencyName: string
    propertyId: string
}