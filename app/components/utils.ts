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
