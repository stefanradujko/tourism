'use server'

import { render } from '@react-email/render'
import { ContactData, EmailData } from '@/app/lib/utils'
import { resendService } from '@/app/lib/resend'
import { ForgotPasswordEmail, ReservationCancellationUserEmail, ReservationCancellationVendorEmail, ReservationConfirmationUserEmail, ReservationNotPayedUserEmail, ReservationPayedUserEmail, ReservationPayedVendorEmail, VerificationEmail } from '@/app/lib/email-templates'
import { format } from 'date-fns'
import { Guest, PaymentType } from '@prisma/client'

export async function sendVerificationEmail(link: string, receiverEmail: string) {
    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Email Verifikacija',
        react: VerificationEmail({ link }),
        html: await render(VerificationEmail({ link })),
        text: await render(VerificationEmail({ link }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendForgotPasswordEmail(link: string, receiverEmail: string) {
    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Zaboravljena Šifra',
        react: ForgotPasswordEmail({ link }),
        html: await render(ForgotPasswordEmail({ link })),
        text: await render(ForgotPasswordEmail({ link }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendReservationUserEmail(receiverEmail: string, propertyName: string, startDate: Date, room: string, price: number, accountNumber: string, referenceNumber: string, agencyName: string, qrCodeUrl: string, adults: number, children: number) {
    const date = format(startDate, 'dd.MM.yyyy')

    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Nova Rezervacija',
        react: ReservationConfirmationUserEmail({ propertyName, date, price, accountNumber, referenceNumber, agencyName, qrCodeUrl, adults, children, room }),
        html: await render(ReservationConfirmationUserEmail({ propertyName, date, price, accountNumber, referenceNumber, agencyName, qrCodeUrl, adults, children, room })),
        text: await render(ReservationConfirmationUserEmail({ propertyName, date, price, accountNumber, referenceNumber, agencyName, qrCodeUrl, adults, children, room }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendReservationPayedUserEmail(receiverEmail: string, propertyName: string, startDate: Date, room: string, agencyName: string, adults: number, children: number, price: number) {
    const date = format(startDate, 'dd.MM.yyyy')

    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Rezervacija Plaćena',
        react: ReservationPayedUserEmail({ propertyName, date, agencyName, adults, children, room, price }),
        html: await render(ReservationPayedUserEmail({ propertyName, date, agencyName, adults, children, room, price })),
        text: await render(ReservationPayedUserEmail({ propertyName, date, agencyName, adults, children, room, price }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendReservationPayedVendorEmail(receiverEmail: string, propertyName: string, startDate: Date, contactData: ContactData, guests: Guest[], referenceNumber: string, room: string, price: number, paymentType: PaymentType) {
    const paymentTypeString = paymentType === PaymentType.ADVANCE ? 'Avans' : paymentType === PaymentType.FULL ? 'Ceo iznos' : 'Rate'
    const date = format(startDate, 'dd.MM.yyyy')

    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Nova Rezervacija',
        react: ReservationPayedVendorEmail({ propertyName, date, price, referenceNumber, room, contactData, guests, paymentType: paymentTypeString }),
        html: await render(ReservationPayedVendorEmail({ propertyName, date, price, referenceNumber, room, contactData, guests, paymentType: paymentTypeString })),
        text: await render(ReservationPayedVendorEmail({ propertyName, date, price, referenceNumber, room, contactData, guests, paymentType: paymentTypeString }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendReservationNotPayedUserEmail(receiverEmail: string, propertyName: string, startDate: Date, room: string, agencyName: string, adults: number, children: number) {
    const date = format(startDate, 'dd.MM.yyyy')

    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Rezervacija Nije Plaćena',
        react: ReservationNotPayedUserEmail({ propertyName, date, room, adults, children }),
        html: await render(ReservationNotPayedUserEmail({ propertyName, date, room, adults, children })),
        text: await render(ReservationNotPayedUserEmail({ propertyName, date, room, adults, children }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendReservationCancellationUserEmail(receiverEmail: string, propertyName: string, startDate: Date) {
    const date = format(startDate, 'dd.MM.yyyy')

    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Otkazana Rezervacija',
        react: ReservationCancellationUserEmail({ propertyName, date }),
        html: await render(ReservationCancellationUserEmail({ propertyName, date })),
        text: await render(ReservationCancellationUserEmail({ propertyName, date }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendReservationCancellationVendorEmail(receiverEmail: string, propertyName: string, startDate: Date, guestName: string, referenceNumber: string, room: string) {
    const date = format(startDate, 'dd.MM.yyyy')

    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Otkazana Rezervacija',
        react: ReservationCancellationVendorEmail({ propertyName, date, guestName, referenceNumber, room }),
        html: await render(ReservationCancellationVendorEmail({ propertyName, date, guestName, referenceNumber, room })),
        text: await render(ReservationCancellationVendorEmail({ propertyName, date, guestName, referenceNumber, room }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}