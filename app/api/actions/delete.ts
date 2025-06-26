'use server'

import { Role } from "@prisma/client";
import { getUserId, validateUser } from "./auth";
import prisma from "@/app/lib/db";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteProperty(id: string): Promise<{ success: boolean, error?: string }> {
    // try {
        return { success: false, error: 'Unauthorized: Nemate potrebne dozvole za brisanje!' };
    //     const role = await validateUser();
    //     if (role !== Role.VENDOR) {
    //         return { success: false, error: 'Unauthorized: Nemate potrebne dozvole za brisanje!' };
    //     }
    //     const userId = await getUserId();
    //     if (!userId) {
    //         return { success: false, error: 'Unauthorized' };
    //     }
    //     // Fetch the property by id
    //     const property = await prisma.property.findUnique({ where: { id } });
    //     if (!property) {
    //         return { success: false, error: 'Ponuda nije pronadjena' };
    //     }
    //     // Check if the property.agency_id belongs to the current user
    //     const agency = await prisma.agency.findFirst({ where: { id: property.agency_id, user_id: userId } });
    //     if (!agency) {
    //         return { success: false, error: 'Unauthorized: Nemate pristup ovoj agenciji!' };
    //     }
    //     await prisma.$transaction(async (tx) => {
    //         await tx.property.delete({ where: { id } });
    //     });
    //     return { success: true };
    // } catch (error) {
    //     console.log('Error in upsert:', error);
    //     return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    // }
}
