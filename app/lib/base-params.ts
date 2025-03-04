class BaseParams {
    location: string
    startDate: string
    numPeople: string

    constructor(location: string, startDate: string, numPeople: string) {
        this.location = location
        this.startDate = startDate
        this.numPeople = numPeople
    }
}

export let baseParams: BaseParams | undefined = undefined

export const setBaseParams = (location: string, startDate: string, numPeople: string) => {
    baseParams = new BaseParams(location, startDate, numPeople)
}
