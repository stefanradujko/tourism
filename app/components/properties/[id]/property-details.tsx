import prisma from "@/app/lib/db";
import { Property, Room, Tour, Image, PropertyParams } from "@/app/lib/utils";
import PropertyDetailsStyle from "./property-details-style";

export default async function PropertyDetails({ searchParams }: { searchParams: Promise<PropertyParams> }) {
    const params = await searchParams
    const id: string = params.id!
    const startDate: Date = new Date(params.startDate!)
    const numPeople: number = parseInt(params.numPeople!)

    const endDate: Date = new Date(startDate)
    endDate.setDate(startDate.getDate() + 60)

    const property: Property[] = await prisma.$queryRaw`
    SELECT Property.id, Property.name, Property.country, Property.location, Property.description, Property.type, Property.stars, Property.restaurant, Property.gym, Property.parking, Property.spa, Agency.phone as agencyPhone, Agency.logoUrl as agencyLogoUrl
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
    SELECT Tour.id, Tour.startDate, Tour.numDays, Tour.transport, Tour.breakfast, Tour.description
    FROM Tour
    WHERE Tour.propertyId=${id} AND Tour.startDate>${startDate} AND Tour.startDate< ${endDate}
    `

    const rooms: Room[] = await prisma.$queryRaw`
    SELECT Price.id, Price.tourId, Room.name, Room.numSingleBeds, Room.numDoubleBeds, Room.numSofaBeds, Room.tv, Room.balcony, Room.airCondition, Room.fridge, Room.kitchen, Room.privateBathroom, Price.pricePerPerson
    FROM Room
    INNER JOIN Price ON Room.id=Price.roomId
    WHERE Room.propertyId=${id} AND Room.numPeople=${numPeople}
    `

    return (
        <PropertyDetailsStyle property={property[0]} images={images} tours={tours} rooms={rooms} />
    );
}