import { validateUser } from '@/app/api/actions/auth'
import Link from 'next/link'
import Style from './style'

export default async function Profile() {
    const userRole = await validateUser()

    return (
        userRole ? <Style role={userRole} /> :
            <Link href='/pages/auth/login' className='h-full w-full flex justify-center items-center drop-shadow group-hover/button:drop-shadow-faint'>
                Login
            </Link>
    )
}