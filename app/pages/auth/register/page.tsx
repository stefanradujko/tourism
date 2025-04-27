import 'server-only'

import React from 'react'
import { validateUser } from '@/app/api/actions/auth'
import Style from './style'

export default async function Register() {
    const userRole = await validateUser()

    return (
        userRole ? <LoggedInMessage /> : <Style />
    )
}

function LoggedInMessage() {
    return (
        <div className='h-full w-full flex justify-center items-center font-bold text-4xl text-primary'>
            Ulogovani ste!
        </div>
    )
}
