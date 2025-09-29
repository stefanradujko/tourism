import 'server-only'

import Style from './style'
import { validateUser } from '@/app/api/actions/auth'
import Message from '@/app/components/ui/message'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Plaćanje',
}

export default async function Checkout() {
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

    return (
        <Style />
    )
}