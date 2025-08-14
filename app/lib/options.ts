import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import SoupKitchenRoundedIcon from '@mui/icons-material/SoupKitchenRounded'
import KebabDiningRoundedIcon from '@mui/icons-material/KebabDiningRounded'
import BrunchDiningRoundedIcon from '@mui/icons-material/BrunchDiningRounded'
import BakeryDiningRoundedIcon from '@mui/icons-material/BakeryDiningRounded'
import NoMealsIcon from '@mui/icons-material/NoMeals'
import LocalAirportIcon from '@mui/icons-material/LocalAirport'
import LocalParkingIcon from '@mui/icons-material/LocalParking'
import DiscountIcon from '@mui/icons-material/Discount'
import SpaIcon from '@mui/icons-material/Spa'
import WifiRoundedIcon from '@mui/icons-material/WifiRounded'
import LocalBarRoundedIcon from '@mui/icons-material/LocalBarRounded'
import BeachAccessRoundedIcon from '@mui/icons-material/BeachAccessRounded'
import PoolIcon from '@mui/icons-material/Pool'
import DownhillSkiingRoundedIcon from '@mui/icons-material/DownhillSkiingRounded'
import CommuteIcon from '@mui/icons-material/Commute'
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded'
import LocalOfferIcon from '@mui/icons-material/LocalOffer'
import DirectionsBusRoundedIcon from '@mui/icons-material/DirectionsBusRounded'
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded'
import { OverridableComponent } from "@mui/material/OverridableComponent"
import { SvgIconTypeMap } from "@mui/material"
import PersonalVideoIcon from '@mui/icons-material/PersonalVideo'
import DoneIcon from '@mui/icons-material/Done'
import BalconyIcon from '@mui/icons-material/Balcony'
import HeatPumpOutlinedIcon from '@mui/icons-material/HeatPumpOutlined'
import KitchenOutlinedIcon from '@mui/icons-material/KitchenOutlined'
import BathtubOutlinedIcon from '@mui/icons-material/BathtubOutlined'
import CountertopsOutlinedIcon from '@mui/icons-material/CountertopsOutlined'
import ApartmentIcon from '@mui/icons-material/Apartment'
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage'
import DoneAllSharpIcon from '@mui/icons-material/DoneAllSharp'
import DirectionsBoatIcon from '@mui/icons-material/DirectionsBoat'

export type Option = {
    key: string
    label: string
    icon: OverridableComponent<SvgIconTypeMap<unknown, 'svg'>>
}

export const reservationStatusOptions: Option[] = [
    { key: 'PENDING', label: 'Na Čekanju', icon: DirectionsBusRoundedIcon },
    { key: 'APPROVED', label: 'Odobreno', icon: DirectionsCarRoundedIcon },
    { key: 'REJECTED', label: 'Odbijeno', icon: CommuteIcon },
    { key: 'EXPIRED', label: 'Isteklo', icon: DirectionsBusRoundedIcon },
    { key: 'CANCELLED', label: 'Otkazano', icon: DirectionsBusRoundedIcon },
]

export const transportOptions: Option[] = [
    { key: 'OWN', label: 'Sopstveni', icon: DirectionsCarRoundedIcon },
    { key: 'BUS', label: 'Autobus', icon: DirectionsBusRoundedIcon },
    { key: 'PLANE', label: 'Avion', icon: LocalAirportIcon },
]

export const tourTransportOptions: Option[] = [
    { key: 'transport_own', label: 'Sopstveni Prevoz', icon: DirectionsCarRoundedIcon },
    { key: 'transport_bus', label: 'Autobuski Prevoz', icon: DirectionsBusRoundedIcon },
    { key: 'transport_plane', label: 'Avio Prevoz', icon: LocalAirportIcon },
]

export const mealOptions: Option[] = [
    { key: 'OWN', label: 'Sopstvena Prehrana', icon: NoMealsIcon },
    { key: 'BREAKFAST', label: 'Doručak', icon: BakeryDiningRoundedIcon },
    { key: 'HALF_BOARD', label: 'Polupansion', icon: SoupKitchenRoundedIcon },
    { key: 'FULL_BOARD', label: 'Pun Pansion', icon: BrunchDiningRoundedIcon },
    { key: 'ALL_INCLUSIVE', label: 'All Inclusive', icon: KebabDiningRoundedIcon },
]

export const propertyTypeOptions: Option[] = [
    { key: 'HOTEL', label: 'Hotel', icon: HolidayVillageIcon },
    { key: 'APARTMENT', label: 'Apartman', icon: ApartmentIcon },
    { key: 'SHIP', label: 'Brod', icon: DirectionsBoatIcon }
]

export const offerOptions: Option[] = [
    { key: 'STANDARD', label: 'Standard Ponuda', icon: DoneIcon },
    { key: 'FIRST_MINUTE', label: 'First Minute Ponuda', icon: LocalOfferIcon },
    { key: 'LAST_MINUTE', label: 'Last Minute Ponuda', icon: DiscountIcon },
]

export const offerFilterOptions: Option[] = [
    { key: 'STANDARD', label: 'Sve Ponude', icon: DoneAllSharpIcon },
    { key: 'FIRST_MINUTE', label: 'First Minute', icon: LocalOfferIcon },
    { key: 'LAST_MINUTE', label: 'Last Minute', icon: DiscountIcon },
]

export const roomAmenities: Option[] = [
    { key: 'tv', label: 'TV', icon: PersonalVideoIcon },
    { key: 'balcony', label: 'Terasa', icon: BalconyIcon },
    { key: 'air_condition', label: 'Klima', icon: HeatPumpOutlinedIcon },
    { key: 'fridge', label: 'Frižider', icon: KitchenOutlinedIcon },
    { key: 'kitchen', label: 'Kuhinja', icon: CountertopsOutlinedIcon },
    { key: 'private_bathroom', label: 'Privatno Kupatilo', icon: BathtubOutlinedIcon },
]

export const propertyAmenities: Option[] = [
    { key: 'parking', label: 'Parking', icon: LocalParkingIcon },
    { key: 'pool', label: 'Bazen', icon: PoolIcon },
    { key: 'beach', label: 'Sopstena Plaža', icon: BeachAccessRoundedIcon },
    { key: 'ski_track', label: 'Na Stazi', icon: DownhillSkiingRoundedIcon },
    { key: 'restaurant', label: 'Restoran', icon: RestaurantRoundedIcon },
    { key: 'bar', label: 'Bar', icon: LocalBarRoundedIcon },
    { key: 'gym', label: 'Teretana', icon: FitnessCenterRoundedIcon },
    { key: 'spa', label: 'Spa Centar', icon: SpaIcon },
    { key: 'wifi', label: 'Wifi', icon: WifiRoundedIcon }
]
