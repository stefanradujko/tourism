import prisma from "@/app/lib/db";
import { Property, Room, Tour, Image, PropertyParams } from "@/app/lib/utils";
import PropertyDetailsStyle from "./property-details-style";

export default async function PropertyDetails({ searchParams }: { searchParams: Promise<PropertyParams> }) {
    const params = await searchParams
    const id: string = params.id!
    // const location: string = params.location!
    const startDate: Date = new Date(params.startDate!)
    const numPeople: number = parseInt(params.numPeople!)

    const property: Property[] = await prisma.$queryRaw`
    SELECT Property.id, Property.name, Property.country, Property.location, Property.description, Property.type, Property.stars, Agency.name as agencyName, Agency.logoUrl as agencyLogoUrl
    FROM Property
    INNER JOIN Agency on Agency.id=Property.agencyId
    WHERE Property.id=${id}
    `

    const images: Image[] = await prisma.$queryRaw`
    SELECT Image.id,Image.imageUrl
    FROM Image
    WHERE Image.propertyId=${id}
    `

    const tours: Tour[] = await prisma.$queryRaw`
    SELECT Tour.id, Tour.startDate, Tour.numDays, Tour.transport, Tour.description
    FROM Tour
    WHERE Tour.propertyId=${id} AND Tour.startDate>${startDate} 
    `

    const rooms: Room[] = await prisma.$queryRaw`
    SELECT Price.id, Price.tourId, Room.name, Room.numSingleBeds, Room.numDoubleBeds, Room.numSofaBeds, Price.pricePerPerson
    FROM Room
    INNER JOIN Price ON Room.id=Price.roomId
    WHERE Room.propertyId=${id} AND Room.numPeople=${numPeople}
    `

    return (
        <PropertyDetailsStyle property={property[0]} images={images} tours={tours} rooms={rooms} />
    );
}