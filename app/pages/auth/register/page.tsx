import 'server-only'

import React from 'react'
import { validateUser } from '@/app/api/actions/auth'
import Message from '@/app/components/ui/message'
import InfoIcon from '@mui/icons-material/Info'
import Style from './style'

export default async function Register() {
    const userRole = await validateUser()

    return (
        userRole ? <Message title='Ulogovani ste!' message='Ulogovani ste na sistem.' icon={<InfoIcon style={{ fontSize: '3.5rem' }} className='text-blue-500' />} /> : <Style />
    )
}
