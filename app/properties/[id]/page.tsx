import { Property } from "@/app/lib/utils";
import prisma from "@/app/lib/db";

export default async function PropertyDetails({ params }: { params: { id: string } }) {
    const { id } = await params
    const property = await prisma.property.findUnique({ where: { id: id } })

    return (
        <div>
            <div>
                {property?.name}
            </div>
            <div>
                {property?.price}
            </div>
            <div>
                {property?.stars}
            </div>
        </div>
    );
}