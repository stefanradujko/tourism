'use server'

import { validateUser } from '@/app/api/actions/auth'
import prisma from '@/app/lib/db'
import { ReservationStatus, Role, PaymentType } from '@prisma/client'

export interface PaymentMatchResult {
    success: boolean
    message: string
    reservationId?: string
    amount?: number
    referenceNumber?: string
    paymentType?: PaymentType
}

/**
 * Find and update a reservation based on reference number and payment information
 * @param paymentAmount - The payment amount to match
 * @param referenceNumber - The reference number to find the reservation
 * @returns PaymentMatchResult with success status and details
 */
export async function findAndUpdateReservation(
    paymentAmount: number,
    referenceNumber: string
): Promise<PaymentMatchResult> {
    try {
        // Validate user authentication
        const user = await validateUser()
        if (!user) {
            return {
                success: false,
                message: 'Morate biti ulogovani!'
            }
        }

        // Find the specific reservation by reference number
        const reservation = await prisma.$queryRaw<{
            id: string
            user_id: string
            reference_number: string
            price: number
            payment_amount: number
            payment_type: string
            status: string
            created_at: Date
            expires_at: Date
            contact_name: string
            email: string
            phone: string
            property_name: string
            start_date: Date
            room_name: string
            agency_name: string
            advance_payment_percentage: number
            reservation_status: ReservationStatus
        }[]>`
            SELECT 
                r.id,
                r.user_id,
                r.reference_number,
                r.price,
                r.payment_amount,
                r.payment_type,
                r.status,
                r.created_at,
                r.expires_at,
                r.contact_name,
                r.email,
                r.phone,
                p.name AS property_name,
                t.start_date,
                rt.name AS room_name,
                a.name AS agency_name,
                a.advance_payment_percentage,
                r.status AS reservation_status
            FROM Reservation r
            INNER JOIN Tour_Room tr ON r.tour_room_id = tr.id
            INNER JOIN Tour t ON tr.tour_id = t.id
            INNER JOIN Property p ON t.property_id = p.id
            INNER JOIN Room_Type rt ON tr.room_id = rt.id
            INNER JOIN Agency a ON p.agency_id = a.id
            WHERE r.reference_number = ${referenceNumber}
        `

        if (reservation.length === 0) {
            return {
                success: false,
                message: `Rezervacija sa referentnim brojem ${referenceNumber} ne postoji!`
            }
        }

        const reservationData = reservation[0]

        // Check if user has permission to access this reservation
        if (user.role !== Role.VENDOR && user.id !== reservationData.user_id) {
            return {
                success: false,
                message: 'Nemate dozvolu za pristup ovoj rezervaciji!'
            }
        }

        // Check if reservation is in NOT_PAYED status
        if (reservationData.status !== ReservationStatus.NOT_PAYED) {
            return {
                success: false,
                message: `Rezervacija nije u statusu NOT_PAYED. Trenutni status: ${reservationData.status}`,
                reservationId: reservationData.id,
                amount: reservationData.payment_amount,
                referenceNumber: reservationData.reference_number
            }
        }

        console.log(`🔍 Found reservation ${reservationData.id} with reference ${referenceNumber} and status ${reservationData.status}`)

        // Check if payment amount is valid (full amount or >= 10% of full amount)
        const fullAmount = reservationData.price
        const advanceAmount = fullAmount * reservationData.advance_payment_percentage

        let reservationStatus: ReservationStatus = ReservationStatus.PAYED
        
        // Determine payment type based on amount
        let paymentType: PaymentType
        if (paymentAmount >= fullAmount) {
            paymentType = PaymentType.FULL
        } else if (paymentAmount >= advanceAmount) {
            paymentType = PaymentType.ADVANCE
        } else {
            paymentType = PaymentType.INSTALLMENT
            reservationStatus = ReservationStatus.NOT_PAYED
        }
        
        console.log(`💰 Payment analysis:`)
        console.log(`   Full amount: ${fullAmount}`)
        console.log(`   Advance amount: ${advanceAmount}`)
        console.log(`   Paid amount: ${paymentAmount}`)
        console.log(`   Payment type: ${paymentType}`)


        // All checks passed, update the reservation
        console.log(`✅ All validations passed for reservation ${reservationData.id}`)
        return await updateReservationToPaid(reservationData.id, paymentAmount, paymentType, reservationStatus, referenceNumber)

    } catch (error) {
        console.error('Greška pri pronalaženju i ažuriranju rezervacije:', error)
        return {
            success: false,
            message: 'Greška pri obradi plaćanja!'
        }
    }
}

/**
 * Update a reservation to PAID status
 * @param reservationId - The reservation ID to update
 * @param paymentAmount - The payment amount
 * @param paymentType - The payment type (FULL, ADVANCE, INSTALLMENT)
 * @param reservationStatus - The new reservation status
 * @param referenceNumber - The reference number (optional)
 * @returns PaymentMatchResult with success status
 */
async function updateReservationToPaid(
    reservationId: string,
    paymentAmount: number,
    paymentType: PaymentType,
    reservationStatus: ReservationStatus,
    referenceNumber?: string
): Promise<PaymentMatchResult> {
    try {
        await prisma.$transaction(async (tx) => {
            // Update reservation status to PAYED and payment details
            await tx.$executeRaw`
                UPDATE Reservation
                SET status = ${reservationStatus}::Reservation_Status, 
                    payment_type = ${paymentType}::Payment_Type,
                    payment_amount = ${paymentAmount},
                    updated_at = NOW()
                WHERE id = ${reservationId}::uuid
            `

            // Log the successful payment
            console.log(`✅ Updated reservation ${reservationId} to PAYED status`)
            console.log(`   Payment amount: ${paymentAmount}`)
            console.log(`   Payment type: ${paymentType}`)
            console.log(`   Reference number: ${referenceNumber || 'N/A'}`)
        })

        return {
            success: true,
            message: 'Rezervacija je uspešno označena kao plaćena!',
            reservationId,
            amount: paymentAmount,
            referenceNumber,
            paymentType
        }

    } catch (error) {
        console.error('Greška pri ažuriranju rezervacije na plaćeno:', error)
        return {
            success: false,
            message: 'Greška pri ažuriranju statusa rezervacije!',
            reservationId,
            amount: paymentAmount,
            referenceNumber,
            paymentType
        }
    }
}

/**
 * Get a specific reservation by ID
 * @param reservationId - The reservation ID to get
 * @returns Reservation details or null if not found
 */
export async function getReservationById(reservationId: string) {
    try {
        const user = await validateUser()
        if (!user) {
            throw new Error('Morate biti ulogovani!')
        }

        const reservation = await prisma.$queryRaw<{
            id: string
            user_id: string
            reference_number: string
            price: number
            payment_amount: number
            payment_type: string
            status: string
            created_at: Date
            expires_at: Date
            contact_name: string
            email: string
            phone: string
            property_name: string
            start_date: Date
            room_name: string
            agency_name: string
        }[]>`
            SELECT 
                r.id,
                r.user_id,
                r.reference_number,
                r.price,
                r.payment_amount,
                r.payment_type,
                r.status,
                r.created_at,
                r.expires_at,
                r.contact_name,
                r.email,
                r.phone,
                p.name AS property_name,
                t.start_date,
                rt.name AS room_name,
                a.name AS agency_name
            FROM Reservation r
            INNER JOIN Tour_Room tr ON r.tour_room_id = tr.id
            INNER JOIN Tour t ON tr.tour_id = t.id
            INNER JOIN Property p ON t.property_id = p.id
            INNER JOIN Room_Type rt ON tr.room_id = rt.id
            INNER JOIN Agency a ON p.agency_id = a.id
            WHERE r.id = ${reservationId}::uuid
        `

        if (reservation.length === 0) {
            return null
        }

        const reservationData = reservation[0]

        // Check permissions
        if (user.role !== Role.VENDOR && user.id !== reservationData.user_id) {
            throw new Error('Nemate dozvolu za pristup ovoj rezervaciji!')
        }

        return reservationData

    } catch (error) {
        console.error('Greška pri dohvatanju rezervacije:', error)
        throw error
    }
}

/**
 * Get all NOT_PAYED reservations for a specific user
 * @param userId - The user ID to get reservations for
 * @returns Array of reservation details
 */
export async function getNotPaidReservations(userId: string) {
    try {
        const user = await validateUser()
        if (!user) {
            throw new Error('Morate biti ulogovani!')
        }

        // Check permissions
        if (user.role !== Role.VENDOR && user.id !== userId) {
            throw new Error('Nemate dozvolu za pristup ovim rezervacijama!')
        }

        const reservations = await prisma.$queryRaw<{
            id: string
            reference_number: string
            price: number
            payment_amount: number
            payment_type: string
            created_at: Date
            expires_at: Date
            contact_name: string
            email: string
            phone: string
            property_name: string
            start_date: Date
            room_name: string
            agency_name: string
        }[]>`
            SELECT 
                r.id,
                r.reference_number,
                r.price,
                r.payment_amount,
                r.payment_type,
                r.created_at,
                r.expires_at,
                r.contact_name,
                r.email,
                r.phone,
                p.name AS property_name,
                t.start_date,
                rt.name AS room_name,
                a.name AS agency_name
            FROM Reservation r
            INNER JOIN Tour_Room tr ON r.tour_room_id = tr.id
            INNER JOIN Tour t ON tr.tour_id = t.id
            INNER JOIN Property p ON t.property_id = p.id
            INNER JOIN Room_Type rt ON tr.room_id = rt.id
            INNER JOIN Agency a ON p.agency_id = a.id
            WHERE r.user_id = ${userId}::uuid
            AND r.status = ${ReservationStatus.NOT_PAYED}::Reservation_Status
            ORDER BY r.created_at DESC
        `

        return reservations

    } catch (error) {
        console.error('Greška pri dohvatanju neplaćenih rezervacija:', error)
        throw error
    }
}
