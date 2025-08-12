import 'server-only'

import Style from './style'
import { validateUser } from '@/app/api/actions/auth'
import { redirect } from 'next/navigation'
import prisma from '@/app/lib/db'

export default async function PaymentPreface() {
    const user = await validateUser()
    if (!user || user.role != 'USER') {
        redirect('/pages/auth/login')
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