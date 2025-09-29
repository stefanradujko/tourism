import 'server-only'

import Style from './style'
import { validateUser } from '@/app/api/actions/auth'
import prisma from '@/app/lib/db'
import Message from '@/app/components/ui/message'
import { hasPendingReservations } from '@/app/api/actions/reservations'
import { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
    title: 'Rezervacija Smeštaja',
}

export default async function PaymentPreface() {
    const [user, hasReservations] = await Promise.all([validateUser(), hasPendingReservations()])

    if (!user) {
        return (
            <Message title='Morate biti ulogovani' message='Morate biti ulogovani da biste rezervisali smeštaj.' type='error' />
        )
    }
    if (user.role != 'USER') {
        return (
            <Message title='Morate biti ulogovani' message='Morate biti ulogovani kao korisnik da biste rezervisali smeštaj!' type='error' />
        )
    }

    if (hasReservations) {
        return (
            <Message title='Već imate jednu rezervaciju' message='Možete imati samo jednu rezervaciju u statusu čekanja!' type='error' />
        )
    }

    const userEmail: { email: string }[] = await prisma.$queryRaw<{ email: string }[]>`
        SELECT email
        FROM public.User
        WHERE id=${user.id}::uuid
    `

    return (
        <Style userEmail={userEmail[0].email} />
    )
}