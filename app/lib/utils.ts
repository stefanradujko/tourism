import { ReactElement } from "react"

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

export class Variable<T> {
    get: T
    set: React.Dispatch<React.SetStateAction<T>>
    constructor(get: any, set: React.Dispatch<React.SetStateAction<T>>) {
        this.get = get
        this.set = set
    }
}

export function handleClickAway(setOpen: React.Dispatch<React.SetStateAction<boolean>>): void {
    setOpen(false)
}
export function openPopover(setOpen: React.Dispatch<React.SetStateAction<boolean>>): void {
    setOpen((prev) => !prev)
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

export type Post = {
    id: string
    name: string
    type: string
    stars: number
    country: string
    location: string
    minStartDate: BigInt
    maxStartDate: BigInt
    minPrice: number
    maxPrice: number
    agency: string
    imageUrl: string
}

export type Tour = {
    id: string,
    location: string,
    description: string,
    type: string
    stars: number
    startDate: Date,
    transport: string,
    pricePerPerson: number
    roomName: string,
}