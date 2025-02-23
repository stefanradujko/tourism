import { ReactElement } from "react"
import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export class CheckboxOptions {
    name: string
    isChecked: boolean
    setChecked: React.Dispatch<React.SetStateAction<boolean>>
    icon: ReactElement
    constructor(name: string, isChecked: boolean, setChecked: React.Dispatch<React.SetStateAction<boolean>>, icon: ReactElement) {
        this.name = name
        this.isChecked = isChecked
        this.setChecked = setChecked
        this.icon = icon
    }
}

export class SelectOptions {
    value: string
    label: string
    icon: ReactElement
    constructor(value: string, label: string, icon: ReactElement) {
        this.value = value
        this.label = label
        this.icon = icon
    }
}

export class PropertyIcon {
    enabled: boolean
    label: string
    icon: ReactElement
    constructor(enabled: boolean, label: string, icon: ReactElement) {
        this.enabled = enabled
        this.label = label
        this.icon = icon
    }
}

export class TourIcon {
    label: string
    icon: ReactElement
    constructor(label: string, icon: ReactElement) {
        this.label = label
        this.icon = icon
    }
}

export class Variable<T> {
    get: T
    set: React.Dispatch<React.SetStateAction<T>>
    constructor(get: T, set: React.Dispatch<React.SetStateAction<T>>) {
        this.get = get
        this.set = set
    }
}

export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}


export function handleClickAway(setOpen: React.Dispatch<React.SetStateAction<boolean>>): void {
    setOpen(false)
}
export function openPopover(setOpen: React.Dispatch<React.SetStateAction<boolean>>): void {
    setOpen((prev) => !prev)
}

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export type PropertyParams = {
    id: string | undefined
    location: string | undefined
    startDate: string | undefined
    numPeople: string | undefined
}

export type SearchParams = {
    location: string | undefined
    startDate: string | undefined
    numPeople: string | undefined
    priceFrom: string | undefined
    priceTo: string | undefined
    fiveDays: string | undefined
    tenDays: string | undefined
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

export type PropertyPost = {
    id: string
    name: string
    type: string
    stars: number
    country: string
    location: string
    restaurant: boolean
    gym: boolean
    parking: boolean
    spa: boolean
    minStartDate: bigint
    maxStartDate: bigint
    minPrice: number
    maxPrice: number
    agencyLogoUrl: string
    imageUrl: string
}

export type Property = {
    id: string
    name: string
    country: string
    location: string
    description: string
    type: string
    stars: number
    restaurant: boolean
    gym: boolean
    parking: boolean
    spa: boolean
    wifi: boolean
    agencyPhone: string
    agencyLogoUrl: string
}

export type Tour = {
    id: string
    // name:string
    startDate: Date
    numDays: number
    transport: string
    breakfast: boolean
    description: string
}

export type Room = {
    id: string
    tourId: string
    name: string
    numSingleBeds: number
    numDoubleBeds: number
    numSofaBeds: number
    tv: boolean
    balcony: boolean
    airCondition: boolean
    fridge: boolean
    kitchen: boolean
    wifi: boolean
    privateBathroom: boolean
    pricePerPerson: number
}

export type Agency = {
    id: string
    name: string
    description: string
    phone: string
    email: string
    website: string
    logoUrl: string
}

export type Image = {
    id: string
    imageUrl: string
}