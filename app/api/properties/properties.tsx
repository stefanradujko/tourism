import { Prisma } from "@prisma/client";
import prisma from "../../lib/db";
import { PropertyPost, SearchParams } from "../../lib/utils";
import PropertiesStyle from "./properties-style";

export default async function Properties({ params }: { params: SearchParams | undefined }) {
    if (!params?.location || !params?.startDate || !params?.numPeople) {
        return <></>;
    }

    const paramLocation: string = params.location
    const paramStartDate: Date = new Date(params.startDate)
    const paramNumPeople: number = parseInt(params.numPeople)

    if (isNaN(paramStartDate.getTime()) || isNaN(paramNumPeople) || paramNumPeople < 1) {
        return <></>
    }

    const paramAppartment: string = !params.appartment || params.appartment == "true" ? "Appartment" : ""
    const paramHotel: string = !params.hotel || params.hotel == "true" ? "Hotel" : ""
    const paramNumDays: number | null = !params.numDays || params.numDays == "Sve" ? null : parseInt(params.numDays)
    const paramAgency: string | null = !params.agency || params.agency == "Sve" ? null : params.agency
    const paramOrganizedTransport: string = !params.organizedTransport || params.organizedTransport == "true" ? "Organizovan" : ""
    const paramOwnTransport: string = !params.ownTransport || params.ownTransport == "true" ? "Sopstven" : ""
    const paramAllTransport: string = params.organizedTransport == "true" && params.ownTransport == "true" ? "Organizovan i Sopstven" : ""
    const paramStars: number = parseInt(params.stars || "1")
    const paramPriceFrom: number = parseInt(params.priceFrom || "10")
    const paramPriceTo: number = parseInt(params.priceTo || "10000")
    const paramPage: number = parseInt(params.page || "1")
    const paramSortBy: string = params.sortBy || "date"

    const endDate: Date = new Date(paramStartDate)
    endDate.setDate(paramStartDate.getDate() + 60)

    try {
        let orderBy: Prisma.Sql = Prisma.sql`ORDER BY "minStartDate" ASC`
        if (paramSortBy == "price")
            orderBy = Prisma.sql`ORDER BY "minPrice" ASC`
        else if (paramSortBy == "numStars")
            orderBy = Prisma.sql`ORDER BY stars DESC`

        const [numPosts, posts] = await Promise.all([
            prisma.$queryRaw<{ count: bigint }[]>`
                SELECT COUNT(*) AS count
                FROM (
                    SELECT Property.id
                    FROM Property
                    INNER JOIN Agency ON Agency.id=Property."agencyId"
                    INNER JOIN Image ON Property.id=Image."propertyId"
                    INNER JOIN Tour ON Property.id=Tour."propertyId"
                    INNER JOIN Room ON  Property.id=Room."propertyId"
                    INNER JOIN Price ON Room.id=Price."roomId"
                    WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                    AND Tour."startDate">${paramStartDate} 
                    AND Tour."startDate"<${endDate} 
                    AND Room."numPeople"=${paramNumPeople} 
                    AND Price."pricePerPerson">=${paramPriceFrom} 
                    AND Price."pricePerPerson"<=${paramPriceTo} 
                    AND Property.type IN (${paramAppartment},${paramHotel}) 
                    AND (${paramNumDays}::integer IS NULL OR Tour."numDays"=${paramNumDays}::integer) 
                    AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                    AND Tour.transport IN (${paramOrganizedTransport},${paramOwnTransport},${paramAllTransport}) 
                    AND Property.stars>=${paramStars}
                    GROUP BY Property.id
                ) AS filteredProperties 
            `,
            prisma.$queryRaw<PropertyPost[]>`
                SELECT Property.id, Property.name, Property.type, Property.stars, 
                       Property.country, Property.location, Property.restaurant, 
                       Property.gym, Property.parking, Property.spa, 
                       MIN(Tour."startDate") as "minStartDate", 
                       MAX(Tour."startDate") as "maxStartDate", 
                       MIN(Price."pricePerPerson") AS "minPrice", 
                       MAX(Price."pricePerPerson") AS "maxPrice", 
                       MIN(Agency."logoUrl") as "agencyLogoUrl", 
                       MIN(Image."imageUrl") as "imageUrl"
                FROM Property
                INNER JOIN Agency ON Agency.id=Property."agencyId"
                INNER JOIN Image ON Property.id=Image."propertyId"
                INNER JOIN Tour ON Property.id=Tour."propertyId"
                INNER JOIN Room ON  Property.id=Room."propertyId"
                INNER JOIN Price ON Room.id=Price."roomId"
                WHERE (Property.country=${paramLocation} OR Property.location=${paramLocation} OR Property.name=${paramLocation}) 
                AND Tour."startDate">${paramStartDate} 
                AND Tour."startDate"<${endDate} 
                AND Room."numPeople"=${paramNumPeople} 
                AND Price."pricePerPerson">=${paramPriceFrom} 
                AND Price."pricePerPerson"<=${paramPriceTo} 
                AND Property.type IN (${paramAppartment},${paramHotel}) 
                AND (${paramNumDays}::integer IS NULL OR Tour."numDays"=${paramNumDays}::integer) 
                AND (${paramAgency}::text IS NULL OR Agency.name=${paramAgency}::text)
                AND Tour.transport IN (${paramOrganizedTransport},${paramOwnTransport},${paramAllTransport}) 
                AND Property.stars>=${paramStars}
                GROUP BY Property.id
                ${orderBy}
                OFFSET 10*${paramPage - 1} LIMIT 10
            `
        ]);

        return (
            <PropertiesStyle
                posts={posts}
                location={params.location}
                numPeople={params.numPeople}
                startDate={params.startDate}
                numPages={Number(numPosts[0].count) / 10}
            />
        );
    } catch (error) {
        console.error('Error in Properties: ' + error)
        throw error
    }
}