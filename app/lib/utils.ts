export class CheckboxOptions {
    name: string
    isChecked: boolean
    setChecked: React.Dispatch<React.SetStateAction<boolean>>
    constructor(name: string, isChecked: boolean, setChecked: React.Dispatch<React.SetStateAction<boolean>>) {
        this.name = name
        this.isChecked = isChecked
        this.setChecked = setChecked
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
    busTransport: string | undefined
    ownTransport: string | undefined
    stars: string | undefined
    sortBy: string | undefined
    page: string | undefined
}

export class Property {
    id: number;
    name: string;
    price: number;
    stars: number;
    constructor(id: number, name: string, price: number, stars: number) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.stars = stars;
    }
}