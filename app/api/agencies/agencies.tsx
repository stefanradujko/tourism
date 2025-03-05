import prisma from "@/app/lib/db";
import { Agency } from "@/app/lib/utils";
import AgenciesStyle from "./agencies-style";

export default async function Agencies() {
    const agencies: Agency[] = await prisma.$queryRaw`
    SELECT id, name, description, phone, email, website, "logoUrl"
    FROM Agency
    `

    return (
        <AgenciesStyle agencies={agencies} />
    );
}