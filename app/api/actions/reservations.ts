'use server'

import { validateUser } from '@/app/api/actions/auth'
import prisma from '@/app/lib/db'
import { Prisma, ReservationStatus, Role, Transport } from '@prisma/client'

// Define types for Prisma models
type Guest = {
    id: string
    name: string
    birth_date: Date
    nationality: string
    reservation_id: string
}

type PaymentType = 'ADVANCE' | 'FULL' | 'INSTALLMENT'
import { convertToRSD, getChildPriceCalculationsSQL, getTotalPriceSQL } from '@/app/lib/price'
import { sendReservationCancellationUserEmail, sendReservationCancellationVendorEmail, sendReservationNotPayedUserEmail, sendReservationPayedUserEmail, sendReservationPayedVendorEmail, sendReservationUserEmail } from './email'
import { generateIPSQRCode } from '@/app/lib/qr-payment'
import { ContactData, ServerGuestData } from '@/app/lib/utils'
import validator from 'validator'
import dayjs, { Dayjs } from 'dayjs'

export async function reserve(tourId: string, roomId: string, guests: ServerGuestData[], contactData: ContactData, transport: Transport, referenceNumber: string, paymentType: PaymentType): Promise<string | undefined> {
    const user = await validateUser()
    if (!user || user.role != Role.USER) {
        return 'Morate biti ulogovani!'
    }

    if (!tourId || !roomId || !transport || !referenceNumber || !paymentType) {
        return 'Greška pri rezervaciji!'
    }

    if (!guests || guests.length == 0) {
        return 'Mora postojati najmanje jedan gost!'
    }

    const cleanPhone = contactData.phone.replace(/[\s\-\(\)]/g, '')
    if (!contactData || !contactData.address || !contactData.city || !contactData.email || !contactData.phone || !/^\d{5}$/.test(contactData.postalCode) || !validator.isEmail(contactData.email) || !/^(06\d{7,8}|(\+381)\d{8,9})$/.test(cleanPhone)) {
        return 'Kontakt podaci nisu validni!'
    }

    

    for (let i = 0; i < guests.length; i++) {
        const guest = guests[i]

        if (!guest.firstName || !guest.lastName || !guest.birthDate || !guest.nationality) {
            return 'Podaci gostiju nisu validni!'
        }
        const birthDate = dayjs(guest.birthDate)
        if (!birthDate.isValid() || birthDate.isAfter(dayjs())) {
            return 'Datum rođenja gostiju nije validan!'
        }
    }

    try {
        if (await hasPendingReservations()) {
            return 'Možete imati samo jednu rezervaciju u statusu čekanja.'
        }
    } catch (error) {
        console.error('Error checking pending reservations:', error)
        return 'Greška pri proveri postojećih rezervacija!'
    }


    const calculateAge = (birthDate: Dayjs): number => {
        return dayjs().diff(birthDate, 'year')
    }

    const calculateExpirationTime = (): Date => {
        const createdAt = new Date()
        const dayOfWeek = createdAt.getDay()

        let expirationTime: Date
        if (dayOfWeek >= 1 && dayOfWeek <= 4) {
            expirationTime = new Date(createdAt)
            expirationTime.setDate(createdAt.getDate() + 1)
            expirationTime.setHours(23, 59, 59, 999)
        } else {
            const daysUntilMonday = dayOfWeek == 0 ? 1 : (8 - dayOfWeek)
            expirationTime = new Date(createdAt)
            expirationTime.setDate(createdAt.getDate() + daysUntilMonday)
            expirationTime.setHours(23, 59, 59, 999)
        }

        return expirationTime
    }

    const numAdults = guests.filter(guest => calculateAge(dayjs(guest.birthDate!)) >= 18).length
    const childrenAges = guests.filter(guest => calculateAge(dayjs(guest.birthDate!)) < 18).map(guest => calculateAge(dayjs(guest.birthDate!)))

    const sortedChildren = childrenAges.sort().join(',')
    const childrenAgeArray = sortedChildren ? sortedChildren.split(',').map(Number) : []
    let babyPresent = false
    for (const child of childrenAgeArray) {
        if (child <= 2) {
            babyPresent = true
            break
        }
    }

    const expirationTime = calculateExpirationTime()
    const numChildren = childrenAgeArray.length
    const contactName = guests[0].firstName + ' ' + guests[0].lastName

    const priceCTEs = getChildPriceCalculationsSQL({ childrenAgeArray, babyPresent })
    const totalPriceExpr = getTotalPriceSQL({ numAdults, numChildren })

    try {
        await prisma.$transaction(async (tx) => {
            // Get price calculation
            const priceResult = await tx.$queryRaw<{ total_price: number }[]>`
                ${priceCTEs}
                SELECT ${Prisma.raw(totalPriceExpr)} as total_price
                FROM Room_Type
                JOIN Tour_Room ON Room_Type.id = Tour_Room.room_id
                JOIN Tour ON Tour_Room.tour_id = Tour.id
                JOIN Price ON Price.tour_room_id = Tour_Room.id
                LEFT JOIN child_prices ON child_prices.tour_room_id = Tour_Room.id AND child_prices.transport = Price.transport_type
                JOIN child_counts ON child_counts.id = Room_Type.property_id
                WHERE Tour.id = ${tourId}::uuid AND Room_Type.id = ${roomId}::uuid AND Price.transport_type = ${transport}::Transport
                LIMIT 1
            `
            const price = priceResult[0].total_price

            // Get reservation details and check room availability
            const reservation = await tx.$queryRaw<{ num_rooms: number, tour_room_id: string, property_name: string, start_date: Date, room_name: string, agency_id: string, agency_name: string, account_number: string, advance_payment_percentage: number }[]>`
                SELECT Tour_Room.num_rooms, Tour_Room.id as tour_room_id, Property.name AS property_name, Tour.start_date, Room_Type.name AS room_name, Agency.id as agency_id, Agency.name AS agency_name, Agency.account_number, Agency.advance_payment_percentage
                FROM Tour_Room
                JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
                JOIN Tour ON Tour_Room.tour_id = Tour.id
                JOIN Property ON Room_Type.property_id = Property.id
                JOIN Agency ON Property.agency_id = Agency.id
                WHERE Tour.id = ${tourId}::uuid AND Room_Type.id = ${roomId}::uuid
            `

            if (reservation[0].num_rooms <= 0) {
                throw new Error('Nema dostupnih soba za ovaj termin!')
            }

            const id = crypto.randomUUID()

            // Create reservation
            await tx.$executeRaw`
                INSERT INTO Reservation (id, created_at, expires_at, status, user_id, tour_room_id, price, transport, agency_id, reference_number, contact_name, email, phone, address, city, postal_code, payment_type)
                VALUES (${id}::uuid, NOW(), ${expirationTime}, ${ReservationStatus.PENDING}::Reservation_Status, ${user.id}::uuid, ${reservation[0].tour_room_id}::uuid, ${price}, ${transport}::Transport, ${reservation[0].agency_id}::uuid, ${referenceNumber}, ${contactName}, ${contactData.email}, ${contactData.phone}, ${contactData.address}, ${contactData.city}, ${contactData.postalCode}, ${paymentType}::Payment_Type)
            `

            // Add guests
            const guestValues = guests.map(guest => {
                const guestName = `${guest.firstName} ${guest.lastName}`;
                return Prisma.sql`(${id}::uuid, ${guestName}, ${guest.birthDate}, ${guest.nationality})`
            })

            await tx.$executeRaw`
                INSERT INTO Guest (reservation_id, name, birth_date, nationality)
                VALUES ${Prisma.join(guestValues, ', ')}
            `

            // Update room availability
            await tx.$executeRaw`
                UPDATE Tour_Room
                SET num_rooms = num_rooms - 1
                WHERE id = ${reservation[0].tour_room_id}::uuid
            `
        })

        // Generate payment details and send email (outside transaction for better performance)
        const priceResult = await prisma.$queryRaw<{ total_price: number }[]>`
            ${priceCTEs}
            SELECT ${Prisma.raw(totalPriceExpr)} as total_price
            FROM Room_Type
            JOIN Tour_Room ON Room_Type.id = Tour_Room.room_id
            JOIN Tour ON Tour_Room.tour_id = Tour.id
            JOIN Price ON Price.tour_room_id = Tour_Room.id
            LEFT JOIN child_prices ON child_prices.tour_room_id = Tour_Room.id AND child_prices.transport = Price.transport_type
            JOIN child_counts ON child_counts.id = Room_Type.property_id
            WHERE Tour.id = ${tourId}::uuid AND Room_Type.id = ${roomId}::uuid AND Price.transport_type = ${transport}::Transport
            LIMIT 1
        `
        const price = priceResult[0].total_price

        const reservation = await prisma.$queryRaw<{ num_rooms: number, tour_room_id: string, property_name: string, start_date: Date, room_name: string, agency_id: string, agency_name: string, account_number: string, advance_payment_percentage: number }[]>`
            SELECT Tour_Room.num_rooms, Tour_Room.id as tour_room_id, Property.name AS property_name, Tour.start_date, Room_Type.name AS room_name, Agency.id as agency_id, Agency.name AS agency_name, Agency.account_number, Agency.advance_payment_percentage
            FROM Tour_Room
            JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
            JOIN Tour ON Tour_Room.tour_id = Tour.id
            JOIN Property ON Room_Type.property_id = Property.id
            JOIN Agency ON Property.agency_id = Agency.id
            WHERE Tour.id = ${tourId}::uuid AND Room_Type.id = ${roomId}::uuid
        `

        const priceToPay = await convertToRSD(paymentType == 'ADVANCE' || paymentType == 'INSTALLMENT' ? price * reservation[0].advance_payment_percentage : price)

        const qrCodeUrl = await generateIPSQRCode({
            accountNumber: reservation[0].account_number,
            amount: priceToPay,
            referenceNumber: referenceNumber,
            payerName: contactName,
            payeeName: reservation[0].agency_name,
            advancePaymentPercentage: reservation[0].advance_payment_percentage
        })

        sendReservationUserEmail(
            contactData.email,
            reservation[0].property_name,
            reservation[0].start_date,
            reservation[0].room_name,
            priceToPay,
            reservation[0].account_number,
            referenceNumber,
            reservation[0].agency_name,
            qrCodeUrl,
            numAdults,
            numChildren
        )
    } catch (error) {
        console.error('Greška pri rezervaciji:', error)
        if (error instanceof Error && error.message === 'Nema dostupnih soba za ovaj termin!') {
            return error.message
        }
        return 'Greška pri rezervaciji'
    }
}

export async function updateReservation(reservationStatus: { reservationId: string, newStatus: ReservationStatus }): Promise<string | undefined> {
    const user = await validateUser()

    if (!user) {
        return 'Morate biti ulogovani!'
    }

    try {
        await prisma.$transaction(async (tx) => {
            // Check authorization
            const reservationCheck = await tx.$queryRaw<{ user_id: string, agency_id: string }[]>`
                SELECT user_id, agency_id 
                FROM reservation 
                WHERE id = ${reservationStatus.reservationId}::uuid
            `

            if (reservationCheck.length == 0 || (reservationCheck[0].user_id != user.id && reservationCheck[0].agency_id != user.id)) {
                throw new Error('Unauthorized')
            }

            // Get reservation details for status update
            const reservationArray = await tx.$queryRaw<{ status: ReservationStatus, property: string, start_date: Date, user_email: string, agency_email: string, room: string, reference_number: string, contact_name: string, agency_name: string, price: number, email: string, phone: string, address: string, city: string, postal_code: string, tour_room_id: string }[]>`
                SELECT Reservation.status, Property.name AS property, Tour.start_date, Reservation.email AS user_email, Agency.email AS agency_email, Room_Type.name AS room, Reservation.reference_number, Reservation.contact_name, Agency.name as agency_name, Reservation.price, Reservation.email, Reservation.phone, Reservation.address, Reservation.city, Reservation.postal_code, Reservation.tour_room_id
                FROM reservation 
                INNER JOIN Tour_Room ON reservation.tour_room_id = Tour_Room.id
                INNER JOIN Tour ON Tour_Room.tour_id = Tour.id
                INNER JOIN Property ON Tour.property_id = Property.id
                INNER JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
                INNER JOIN Agency ON Property.agency_id = Agency.id
                WHERE reservation.id = ${reservationStatus.reservationId}::uuid
                GROUP BY Reservation.id, Reservation.status, Property.name, Tour.start_date, Reservation.email, Agency.email, Room_Type.name, Reservation.reference_number, Reservation.contact_name, Agency.name, Reservation.price, Reservation.email, Reservation.phone, Reservation.postal_code, Reservation.tour_room_id
            `

            const reservation = reservationArray[0]
            const prevStatus = reservation.status

            // Update reservation status
            await tx.$executeRaw`
                UPDATE reservation
                SET status = ${reservationStatus.newStatus}::Reservation_Status, updated_at = NOW()
                WHERE id = ${reservationStatus.reservationId}::uuid
            `

            // Update room availability if needed
            if ((reservationStatus.newStatus === 'CANCELLED' || reservationStatus.newStatus === 'EXPIRED' || reservationStatus.newStatus === 'NOT_PAYED') && (prevStatus === 'PENDING' || prevStatus === 'PAYED')) {
                await tx.$executeRaw`
                    UPDATE Tour_Room
                    SET num_rooms = num_rooms + 1
                    WHERE id = ${reservation.tour_room_id}::uuid
                `
            }
        })

        // Send emails outside transaction for better performance
        const [guests, reservationArray] = await Promise.all([
            prisma.$queryRaw<Guest[]>`
                SELECT * FROM Guest
                WHERE reservation_id = ${reservationStatus.reservationId}::uuid
            `,
            prisma.$queryRaw<{ status: ReservationStatus, property: string, start_date: Date, user_email: string, agency_email: string, room: string, reference_number: string, contact_name: string, agency_name: string, price: number, email: string, phone: string, address: string, city: string, postal_code: string, tour_room_id: string }[]>`
                SELECT Reservation.status, Property.name AS property, Tour.start_date, Reservation.email AS user_email, Agency.email AS agency_email, Room_Type.name AS room, Reservation.reference_number, Reservation.contact_name, Agency.name as agency_name, Reservation.price, Reservation.email, Reservation.phone, Reservation.address, Reservation.city, Reservation.postal_code, Reservation.tour_room_id
                FROM reservation 
                INNER JOIN Tour_Room ON reservation.tour_room_id = Tour_Room.id
                INNER JOIN Tour ON Tour_Room.tour_id = Tour.id
                INNER JOIN Property ON Tour.property_id = Property.id
                INNER JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
                INNER JOIN Agency ON Property.agency_id = Agency.id
                WHERE reservation.id = ${reservationStatus.reservationId}::uuid
                GROUP BY Reservation.id, Reservation.status, Property.name, Tour.start_date, Reservation.email, Agency.email, Room_Type.name, Reservation.reference_number, Reservation.contact_name, Agency.name, Reservation.price, Reservation.email, Reservation.phone, Reservation.postal_code, Reservation.tour_room_id
            `
        ])

        const numAdults = guests.filter(guest => dayjs().diff(dayjs(guest.birth_date), 'year') >= 18).length
        const numChildren = guests.filter(guest => dayjs().diff(dayjs(guest.birth_date), 'year') < 18).length

        const reservation = reservationArray[0]
        const prevStatus = reservation.status
        const contactData = {
            email: reservation.email,
            phone: reservation.phone,
            address: reservation.address,
            city: reservation.city,
            postalCode: reservation.postal_code
        }

        if (reservationStatus.newStatus === 'PAYED') {
            const priceRSD = await convertToRSD(reservation.price)
            sendReservationPayedUserEmail(reservation.user_email, reservation.property, reservation.start_date, reservation.room, reservation.agency_name, numAdults, numChildren)
            sendReservationPayedVendorEmail(reservation.agency_email, reservation.property, reservation.start_date, contactData, guests, reservation.reference_number, reservation.room, priceRSD)
        }
        else if (reservationStatus.newStatus === 'CANCELLED') {
            if (prevStatus === 'PENDING') {
                sendReservationCancellationUserEmail(reservation.user_email, reservation.property, reservation.start_date)
            }
            else {
                sendReservationCancellationUserEmail(reservation.user_email, reservation.property, reservation.start_date)
                sendReservationCancellationVendorEmail(reservation.agency_email, reservation.property, reservation.start_date, reservation.contact_name, reservation.reference_number, reservation.room)
            }
        }
        else if (reservationStatus.newStatus === 'EXPIRED' || reservationStatus.newStatus === 'NOT_PAYED') {
            sendReservationNotPayedUserEmail(reservation.user_email, reservation.property, reservation.start_date, reservation.room, reservation.agency_name, numAdults, numChildren)
        }
    } catch (error) {
        console.error('Greška pri ažuriranju rezervacije:', error instanceof Error ? error.message : 'Unknown error')
        if (error instanceof Error && error.message === 'Unauthorized') {
            return error.message
        }
        return 'Greška pri ažuriranju rezervacije!'
    }
}

export async function markReservationsAsSeen(): Promise<string | undefined> {
    const user = await validateUser()
    if (!user) {
        return 'Morate biti ulogovani!'
    }

    try {
        await prisma.$transaction(async (tx) => {
            await (user.role == Role.VENDOR ?
                tx.$executeRaw`
                    UPDATE reservation
                    SET seen_agency = TRUE
                    WHERE EXISTS (
                        SELECT 1
                        FROM Reservation
                        INNER JOIN Agency ON Reservation.agency_id = Agency.id
                        WHERE Agency.user_id = ${user.id}::uuid
                    )
                `:
                tx.$executeRaw`
                    UPDATE reservation
                    SET seen_user = TRUE
                    WHERE user_id = ${user.id}::uuid
                `)
        })
    } catch (error) {
        console.error('Greška pri označavanju rezervacije kao vidljive:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri označavanju rezervacije kao vidljive!'
    }
}

export async function hasPendingReservations(): Promise<string | boolean> {
    try {
        const user = await validateUser()
        if (!user) {
            return 'Unauthorized'
        }

        const pendingReservations = await prisma.$queryRaw<{ count: bigint }[]>`
            SELECT COUNT(*) as count
            FROM Reservation
            WHERE user_id = ${user.id}::uuid
            AND status = 'PENDING'
        `

        const count = Number(pendingReservations[0]?.count || 0)
        return count > 0
    } catch (error) {
        console.error('Error checking pending reservations:', error)
        throw new Error('Failed to check pending reservations')
    }
}