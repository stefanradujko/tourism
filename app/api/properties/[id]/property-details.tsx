import prisma from "@/app/lib/db";
import { Property, Room, Tour, Image, PropertyParams } from "@/app/lib/utils";
import PropertyDetailsStyle from "./property-details-style";
import { notFound } from 'next/navigation';

export default async function PropertyDetails({ searchParams }: { searchParams: Promise<PropertyParams> }) {
    const params = await searchParams
    const id: string = params.id!
    const startDate: Date = new Date(params.startDate!)
    const numPeople: number = parseInt(params.numPeople!)

    // Validate date and numPeople
    if (isNaN(startDate.getTime())) {
        throw new Error('Invalid start date');
    }
    if (isNaN(numPeople) || numPeople < 1) {
        throw new Error('Invalid number of people');
    }

    const endDate: Date = new Date(startDate)
    endDate.setDate(startDate.getDate() + 60)

    try {
        const [property, images, tours, rooms] = await Promise.all([
            prisma.$queryRaw<Property[]>`
                SELECT Property.id, Property.name, Property.country, Property.location, 
                       Property.description, Property.type, Property.stars, Property.restaurant, 
                       Property.gym, Property.parking, Property.spa, Agency.phone as "agencyPhone", 
                       Agency."logoUrl" as "agencyLogoUrl"
                FROM Property
                INNER JOIN Agency on Agency.id=Property."agencyId"
                WHERE Property.id=${id}::uuid
            `,
            prisma.$queryRaw<Image[]>`
                SELECT Image.id,Image."imageUrl"
                FROM Image
                WHERE Image."propertyId"=${id}::uuid
            `,
            prisma.$queryRaw<Tour[]>`
                SELECT Tour.id, Tour."startDate", Tour."numDays", Tour.transport, 
                       Tour.breakfast, Tour.description
                FROM Tour
                WHERE Tour."propertyId"=${id}::uuid
                AND Tour."startDate">${startDate} 
                AND Tour."startDate"<${endDate}
            `,
            prisma.$queryRaw<Room[]>`
                SELECT Price.id, Price.tourId, Room.name, Room."numSingleBeds", 
                       Room."numDoubleBeds", Room."numSofaBeds", Room.tv, Room.balcony, 
                       Room."airCondition", Room.fridge, Room.kitchen, Room."privateBathroom", 
                       Price."pricePerPerson"
                FROM Room
                INNER JOIN Price ON Room.id=Price."roomId"
                WHERE Room."propertyId"=${id}::uuid AND Room."numPeople"=${numPeople}
            `
        ]);

        if (!property.length) {
            notFound();
        }

        return (
            <PropertyDetailsStyle
                property={property[0]}
                images={images}
                tours={tours}
                rooms={rooms}
            />
        );
    } catch (error) {
        console.error('Error in PropertyDetails:', error);
        throw error; // Let Next.js error boundary handle it
    }
}