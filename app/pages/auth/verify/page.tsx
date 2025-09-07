'use client'

import { verifyEmail } from '@/app/api/actions/auth'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Button from '@/app/components/ui/button'
import Message from '@/app/components/ui/message'
import LoginIcon from '@mui/icons-material/Login'

export default function Verify() {
    const [status, setStatus] = useState<'Verifikacija' | 'Uspeh!' | 'Greška!'>('Verifikacija')
    const [message, setMessage] = useState<string>('Verifikacija u toku...')
    const searchParams = useSearchParams()
    const email = searchParams.get('email')
    const token = searchParams.get('token')

    useEffect(() => {
        const verify = async () => {
            if (token && email) {
                const error = await verifyEmail({ email: email, token: token })
                if (error) {
                    setStatus('Greška!')
                    setMessage(error)
                }
                else {
                    setStatus('Uspeh!')
                    setMessage('Korisnički nalog je aktiviran!')
                }
            }
            else {
                setStatus('Verifikacija')
                setMessage('Proverite mail!')
            }
        }

        verify()
    }, [token, email])

    return (
        <main className='w-full h-full flex justify-center items-center'>
            <div className='flex flex-col gap-5'>
                <Message
                    title={status}
                    message={message}
                    type={status == 'Verifikacija' ? 'info' : status == 'Uspeh!' ? 'success' : 'error'}
                />
                {status == 'Uspeh!' && (
                    <Link href='/pages/auth/login'>
                        <Button className='flex items-center justify-center gap-1'>
                            <span>Prijavi Se</span>
                            <LoginIcon aria-hidden='true' fontSize='small' />
                        </Button>
                    </Link>
                )}
            </div>
        </main>
    )
}