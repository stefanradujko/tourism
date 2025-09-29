import 'server-only'

import React from 'react'
import { validateUser } from '@/app/api/actions/auth'
import Message from '@/app/components/ui/message'
import Style from './style'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Registracija',
}

export default async function Register() {
    const user = await validateUser()

    return (
        user ?
            <Message title='Ulogovani ste!' message='Ulogovani ste na sistem.' type='info' />
            :
            <Style />
    )
}
