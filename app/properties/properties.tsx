import { Prisma } from "@prisma/client";
import prisma from "../lib/db";
import { Post, SearchParams } from "../lib/utils";
import Link from "next/link";
import { Button } from "@mui/material";
import Posts from "./posts";

// const compareByPrice = (first: Property, second: Property) => {
//     if (Number(first.price) > Number(second.price))
//         return 1
//     return -1
// }

// const compareByStars = (first: Property, second: Property) => {
//     if (Number(first.stars) < Number(second.stars))
//         return 1
//     return -1
// }

// const compareFunctions = new Map()
// compareFunctions.set("cena", compareByPrice)
// compareFunctions.set("broj zvezdica", compareByStars)
// compareFunctions.set("podrazumevano", undefined)
// compareFunctions.set("", undefined)

// properties.sort(compareFunctions.get(params?.sortBy))
export default async function Properties({ params }: { params: SearchParams | undefined }) {
    if (!params?.location || !params?.startDate || !params?.numPeople) {
        return
    }
    //sql injection?
    const paramLocation: string = params.location
    const paramStartDate: Date = new Date(params.startDate)
    const paramNumPeople: number = parseInt(params.numPeople)

    const paramAppartment: string = !params.appartment || params.appartment == "true" ? "Appartment" : ""
    const paramHotel: string = !params.hotel || params.hotel == "true" ? "Hotel" : ""
    const paramFiveDays: number = !params.fiveDays || params.fiveDays == "true" ? 5 : 0
    const paramTenDays: number = !params.tenDays || params.tenDays == "true" ? 10 : 0
    const paramOrganizedTransport: string = !params.organizedTransport || params.organizedTransport == "true" ? "organized" : ""
    const paramOwnTransport: string = !params.ownTransport || params.ownTransport == "true" ? "own" : ""
    const paramStars: number = parseInt(params.stars || "1")
    const paramPriceFrom: number = parseInt(params.priceFrom || "10")
    const paramPriceTo: number = parseInt(params.priceTo || "10000")
    const paramPage: number = parseInt(params.page || "1")
    const paramSortBy: string = params.sortBy || "date"

    let orderBy: Prisma.Sql = Prisma.sql`ORDER BY startDate ASC`
    if (paramSortBy == "price")
        orderBy = Prisma.sql`ORDER BY minPrice ASC`
    else if (paramSortBy == "stars")
        orderBy = Prisma.sql`ORDER BY stars DESC`

    const res: Post[] = await prisma.$queryRaw`
    SELECT Property.id, Property.name, Property.type, Property.stars, Property.country, Property.location, MIN(Tour.startDate) as minStartDate, MAX(Tour.startDate) as maxStartDate, MIN(Price.pricePerPerson) AS minPrice, MAX(Price.pricePerPerson) AS maxPrice, Agency.name as agency, Image.imageUrl
    FROM Property 
    INNER JOIN Image ON Property.id=Image.propertyId
    INNER JOIN Tour ON Property.id=Tour.propertyId
    INNER JOIN Agency ON Agency.id=Tour.agencyId
    INNER JOIN Room ON  Property.id=Room.propertyId
    INNER JOIN Price ON Room.id=Price.roomId
    WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) AND Tour.startDate>${paramStartDate} AND Room.numPeople=${paramNumPeople} AND Price.pricePerPerson>=${paramPriceFrom} AND Price.pricePerPerson<=${paramPriceTo} AND Tour.numDays IN (${paramFiveDays},${paramTenDays}) AND Property.type IN (${paramAppartment},${paramHotel}) AND Tour.transport IN (${paramOrganizedTransport},${paramOwnTransport}) AND Property.stars>=${paramStars}
    GROUP BY Property.id
    ${orderBy}
    LIMIT 10*${paramPage - 1},10
    `
    console.log(res)

    return (
        <Posts posts={res} />
    );
}