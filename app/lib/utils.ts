import { ReactElement, ReactHTML } from "react"
import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Dayjs } from "dayjs";
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded';
import LocalParkingIcon from '@mui/icons-material/LocalParking';
import SpaIcon from '@mui/icons-material/Spa';
import WifiRoundedIcon from '@mui/icons-material/WifiRounded';
import LocalBarRoundedIcon from '@mui/icons-material/LocalBarRounded';
import BeachAccessRoundedIcon from '@mui/icons-material/BeachAccessRounded';
import PoolIcon from '@mui/icons-material/Pool';
import DownhillSkiingRoundedIcon from '@mui/icons-material/DownhillSkiingRounded';
import CommuteIcon from '@mui/icons-material/Commute';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import NoMealsRoundedIcon from '@mui/icons-material/NoMealsRounded';
import DirectionsBusRoundedIcon from '@mui/icons-material/DirectionsBusRounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import { OverridableComponent } from "@mui/material/OverridableComponent";
import { SvgIconTypeMap } from "@mui/material";
import PersonalVideoIcon from '@mui/icons-material/PersonalVideo';
import BalconyIcon from '@mui/icons-material/Balcony';
import HeatPumpOutlinedIcon from '@mui/icons-material/HeatPumpOutlined';
import KitchenOutlinedIcon from '@mui/icons-material/KitchenOutlined';
import BathtubOutlinedIcon from '@mui/icons-material/BathtubOutlined';
import CountertopsOutlinedIcon from '@mui/icons-material/CountertopsOutlined';
import ApartmentIcon from '@mui/icons-material/Apartment';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';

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
    offer: string | undefined
    location: string | undefined
    startDate: string | undefined
    numAdults: string | undefined
    children: string | undefined
}

export type BaseParams = {
    location: string | null
    startDate: Dayjs | null
    numAdults: number
    children: number[]
}

export type SearchParams = {
    offer: string | undefined
    location: string | undefined
    startDate: string | undefined
    numAdults: string | undefined
    children: string | undefined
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

export type PropertyPost = {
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

export type Property = {
    id: string
    name: string
    country: string
    location: string
    description: any
    additionalInfo: any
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
    games: boolean
    agencyLogoUrl: string
}

export type Tour = {
    id: string
    startDate: Date
    numDays: number
    transport: string
    mealPlan: string
    discount: number | undefined
    offer: string
}

export type Room = {
    id: string
    tourId: string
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
    totalPrice: number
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

export type AgencyBasics = {
    name: string
    logoUrl?: string
}

export type Image = {
    id: string
    imageUrl: string
    propertyId: string
}

export type User = {
    id: string
    role: string
}