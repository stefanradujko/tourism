'server-only'

import { validateUser } from '@/app/api/actions/auth'
import Message from '@/app/components/ui/message'
import Style from './style'

export default async function ForgotPassword() {
    const userRole = await validateUser()

    return (
        userRole ?
            <Message title='Ulogovani ste!' message='Ulogovani ste na sistem.' type='info' />
            :
            <Style />
    )
}