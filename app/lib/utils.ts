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
    busTransport: string  | undefined
    planeTransport: string  | undefined
    ownTransport: string  | undefined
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
    ski_track: boolean
    discount: number | null
    image_url: string
    min_start_date: bigint
    max_start_date: bigint
    agency_logo_url: string
    agency_name: string
    min_price: number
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
    ski_track: boolean
    image_url: string
}

export type AgencyBasics = {
    name: string
    logo_url: string
}

export type ImageBasics = {
    id: string
    image_url: string
}

export type PropertyAggregate = {
    id: string
    name: string
    country: string
    location: string
    description: JSONContent
    additional_info: JSONContent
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
    ski_track: boolean
    agency_logo_url: string
    agency_name: string
}

export type RoomAggregate = {
    id: string
    name: string
    single_beds: number
    double_beds: number
    sofa_beds: number
    size: number
    balcony: boolean
    air_condition: boolean
    fridge: boolean
    kitchen: boolean
    private_bathroom: boolean
    tv: boolean
    tour_id: string
    total_price: number
}

export type ReservationAggregate = {
    id: string
    created_at: Date
    updated_at: Date
    status: string
    offer: string
    num_adults: number
    children: string
    price: number
    property_name: string
    room_name: string
    start_date: Date
    end_date: Date
    transport: string
    property_id: string
}

export type UserRole = {
    id: string
    role: string
}

export type UserPassword = {
    id: string
    password: string
}

export type LoginData = {
    email: string
    password: string
}

export type RegisterData = {
    email: string
    password: string
    repeatedPassword: string
}

export type Filters = {
    numStars: string
    priceFrom: string
    priceTo: string
    numDays: string
    agency: string
    busTransport: string
    planeTransport: string
    ownTransport: string
    appartment: string
    hotel: string
    sortBy: string
}


export type EmailData = {
    from: string
    to: string
    subject: string
    react: React.ReactElement
    html: string
    text: string
}