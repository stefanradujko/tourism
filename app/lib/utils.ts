import { ReactElement } from 'react'
import { Dayjs } from 'dayjs'
import { JSONContent } from '@tiptap/react'
import { Child_Price, Price, Property, PropertyType, Room_Type, Tour, Tour_Room, Transport, Image, Role } from '@prisma/client'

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
    label?: string
    icon?: ReactElement
    constructor(value: Variable<boolean>, label?: string, icon?: ReactElement) {
        this.value = value
        this.label = label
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

export class ImageGridOption {
    imageUrl: string
    title: string
    link: string
    constructor(imageUrl: string, title: string, link: string) {
        this.imageUrl = imageUrl
        this.title = title
        this.link = link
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
    totalPrice: number | undefined
}

export type PropertyParams = {
    location: string | undefined
    startDate: string | undefined
    numAdults: string | undefined
    children: string | undefined
}

export type PropertyWithLocationData = Property & {
    location: string
    country: string
}

export type Filters = {
    stars: string
    priceFrom: string
    priceTo: string
    numDays: string
    agency: string
    bus: string
    plane: string
    own: string
    apartment: string
    hotel: string
    ship: string
    mealPlan: string
    pool: string
    parking: string
    sortBy: string
    offer: string
}

export type SearchResultsParams = PropertyParams & Filters & {
    endDate: string | undefined
    page: string | undefined
}

export type OffersParams = Filters & {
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
    agency_logo_url: string
    agency_name: string
    min_price: number
}

export type DashboardPost = {
    id: string
    name: string
    stars: number
    country: string
    location: string
    image_url: string
}

export type NumRoomsPerTour = {
    start_date: Date
    end_date: Date
    property_id: string
    num_rooms: number
}

export type AgencyBasics = {
    name: string
    logo_url: string
}

export type ImageBasics = {
    id: string
    image_url: string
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
    transport_type: Transport
    num_rooms: number
}

export type ReservationAggregate = {
    id: string
    created_at: Date
    updated_at: Date | null
    expires_at: Date
    status: string
    offer: string
    num_adults: number
    num_children: number
    price: number
    transport: string
    property_name: string
    room_name: string
    start_date: Date
    end_date: Date
    property_id: string
    agency_name: string
}

export type UserRole = {
    id: string
    role: Role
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

export type ResetPasswordData = {
    email: string
    password: string
    repeatedPassword: string
    token: string
}

export type VerifyEmailData = {
    email: string
    token: string
}

export type EmailData = {
    from: string
    to: string
    subject: string
    react: React.ReactElement
    html: string
    text: string
}

export type ContactData = {
    email: string
    phone: string
    address: string
    city: string
    postalCode: string
}

export type GuestData = {
    firstName: string
    lastName: string
    birthDate: Dayjs | null
    nationality: string
}

export type ServerGuestData = {
    firstName: string
    lastName: string
    birthDate: Date | null
    nationality: string
}

export type CheckoutData = {
    agencyId: string
    agencyName: string
    accountNumber: string
    advancePaymentPercentage: number
    daysBeforeLastPayment: number
    propertyId: string
    propertyName: string
    tourId: string
    tourStartDate: Date
    tourEndDate: Date
    roomId: string
    roomName: string
    transport: Transport
    totalPrice: number
    contactData: ContactData
    guests: GuestData[]
    numAdults: number
    children: number[]
}

export type PaymentData = {
    accountNumber: string
    amount: number
    referenceNumber: string
    payerName: string
    payeeName: string
    advancePaymentPercentage: number
}

export function createEmptyProperty(agencyId: string): PropertyWithLocationData {
    return {
        id: crypto.randomUUID(),
        name: '',
        location_id: '',
        address: '',
        description: createEmptyDescription(),
        additional_info: createEmptyDescription(),
        type: PropertyType.HOTEL,
        stars: 0,
        restaurant: false,
        bar: false,
        gym: false,
        parking: false,
        spa: false,
        pool: false,
        wifi: false,
        beach: false,
        ski_track: false,
        max_child_age: 0,
        agency_id: agencyId,
        map_latitude: 44.816,
        map_longitude: 20.457,
        location: '',
        country: ''
    }
}

export function createEmptyRoomType(propertyId: string): Room_Type {
    return {
        id: crypto.randomUUID(),
        name: '',
        single_beds: 0,
        double_beds: 0,
        sofa_beds: 0,
        size: 0,
        capacity: 0,
        min_adults: 0,
        max_adults: 0,
        max_children: 0,
        additional_baby: false,
        balcony: false,
        air_condition: false,
        fridge: false,
        kitchen: false,
        private_bathroom: false,
        tv: false,
        property_id: propertyId
    }
}

export function createEmptyTour(propertyId: string): Tour {
    return {
        id: crypto.randomUUID(),
        offer: 'STANDARD',
        start_date: new Date(),
        meal_plan: 'OWN',
        property_id: propertyId,
        discount: null,
        additional_costs: null,
        end_date: new Date(),
        transport_own: false,
        transport_bus: false,
        transport_plane: false,
    }
}

export function createEmptyTourRoom(tourId: string, roomId: string): Tour_Room {
    return {
        id: crypto.randomUUID(),
        num_rooms: 0,
        first_child_free: false,
        tour_id: tourId,
        room_id: roomId
    }
}

export function createEmptyPrice(tourRoomId: string, transport: Transport): Price {
    return {
        id: crypto.randomUUID(),
        base_price: 0,
        fixed_room_price: null,
        sofa_adult_price: null,
        single_adult_price: null,
        transport_type: transport,
        tour_room_id: tourRoomId
    }
}

export function createEmptyChildPrice(tourRoomId: string, transport: Transport): Child_Price {
    return {
        id: crypto.randomUUID(),
        price: 0,
        age_from: 0,
        age_to: 0,
        transport_type: transport,
        tour_room_id: tourRoomId
    }
}

export function createEmptyImage(propertyId: string, imageUrl: string): Image {
    return {
        id: crypto.randomUUID(),
        image_url: imageUrl,
        property_id: propertyId
    }
}

export function createEmptyDescription(): JSONContent {
    return {
        type: 'doc',
        content: [
            {
                type: 'paragraph'
            }
        ]
    }
}
