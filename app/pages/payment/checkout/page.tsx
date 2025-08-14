import 'server-only'

import Style from './style'
import { validateUser } from '@/app/api/actions/auth'
import { redirect } from 'next/navigation'

export default async function Checkout() {
    const user = await validateUser()
    if (!user || user.role != 'USER') {
        redirect('/pages/auth/login')
    }

    return (
        <Style />
    )
}