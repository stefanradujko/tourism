class BaseParams {
    location: string
    startDate: string
    numAdults: string
    children: string

    constructor(location: string, startDate: string, numAdults: string, children: string) {
        this.location = location
        this.startDate = startDate
        this.numAdults = numAdults
        this.children = children
    }
}

export let baseParams: BaseParams | undefined = undefined

export const setBaseParams = (location: string, startDate: string, numAdults: string, children: string) => {
    baseParams = new BaseParams(location, startDate, numAdults, children)
}
