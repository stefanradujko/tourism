import 'server-only'

import { validateUser } from '@/app/api/actions/auth'
import Link from 'next/link'
import Style from './style'
import { MovingUnderline } from '@/app/components/ui/underline'

export default async function Profile() {
    const user = await validateUser()

    return (
        user ?
            <Style role={user.role} />
            :
            <Link href='/pages/auth/login' className='h-full w-full flex justify-center items-center group'>
                <div className='relative'>
                    Login
                    <MovingUnderline />
                </div>
            </Link>
    )
}