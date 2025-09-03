import 'server-only'

import Style from './style'
import { validateUser } from '@/app/api/actions/auth'
import prisma from '@/app/lib/db'
import Message from '@/app/components/ui/message'

export default async function PaymentPreface() {
    const user = await validateUser()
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

    const userEmail: { email: string }[] = await prisma.$queryRaw<{ email: string }[]>`
        SELECT email
        FROM public.User
        WHERE id=${user.id}::uuid
    `

    return (
        <Style userEmail={userEmail[0].email} />
    )
}