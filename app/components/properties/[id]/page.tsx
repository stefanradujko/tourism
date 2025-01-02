import prisma from "@/app/lib/db";
import { Tour } from "@/app/lib/utils";
import Tours from "./tours";

export default async function PropertyDetails({ params }: { params: { id: string } }) {
    const { id } = await params
    const property = await prisma.property.findUnique({ where: { id: id } })

    const res: Tour[] = await prisma.$queryRaw`
    SELECT Price.id, Property.location, Property.description, Property.type, Property.stars,Tour.startDate, Tour.transport, Price.pricePerPerson, Room.name AS roomName
    FROM Property 
    INNER JOIN Tour ON Property.id=Tour.propertyId
    INNER JOIN Room ON  Property.id=Room.propertyId
    INNER JOIN Price ON Room.id=Price.roomId
    WHERE Property.id=${id}
    `
    // ${orderBy}

    console.log(res)

    return (
        <Tours tours={res} />
    );
}