'use server'

import { getUserId, validateUser } from '@/app/api/actions/auth'
import prisma from '@/app/lib/db'
import { ReservationStatus, Role } from '@prisma/client'

export async function reserve(tourId: string, roomId: string, numAdults: number, children: number, price: number): Promise<string | undefined> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return 'Morate biti ulogovani!'
    }
    if (role != Role.USER) {
        return 'Morate biti ulogovani kao korisnik!'
    }

    try {
        await prisma.$executeRaw`
            INSERT INTO reservation (status,num_adults,children,user_id,tour_id,room_id,price)
            VALUES (${ReservationStatus.PENDING},${numAdults},${children},${userId},${tourId},${roomId},${price})
        `
    } catch (error) {
        console.error('Greška pri rezervaciji:', error)
        return 'Greška pri rezervaciji'
    }
}

export async function updateReservation(reservationStatus: { reservationId: string, newStatus: ReservationStatus }): Promise<string | undefined> {
    const [role, userId] = await Promise.all([
        validateUser(),
        getUserId()
    ])

    if (!userId) {
        return 'Morate biti ulogovani!'
    }
    if (role != Role.VENDOR) {
        return 'Morate biti ulogovani kao agent!'
    }

    try {
        await prisma.$executeRaw`
            UPDATE reservation
            SET status = ${reservationStatus.newStatus}::Reservation_Status, updated_at = ${new Date()}
            WHERE id = ${reservationStatus.reservationId}::uuid
        `
    } catch (error) {
        console.error('Greška pri ažuriranju rezervacije:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri ažuriranju rezervacije!'
    }
}

export async function markReservationsAsSeen(): Promise<string | undefined> {
    const userId = await getUserId()

    if (!userId) {
        return 'Morate biti ulogovani!'
    }

    try {
        await prisma.$executeRaw`
            UPDATE reservation
            SET seen = TRUE
            WHERE user_id = ${userId}::uuid
        `
    } catch (error) {
        console.error('Greška pri označavanju rezervacije kao vidljive:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri označavanju rezervacije kao vidljive!'
    }
}
