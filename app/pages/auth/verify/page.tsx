'use client'

import { verifyUser } from '@/app/api/actions/auth'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import InfoIcon from '@mui/icons-material/Info'
import Button from '@/app/components/ui/button'
import Loading from '@/app/components/ui/loading'

export default function VerifyWithSuspense() {
    return (
        <Suspense fallback={<Loading />}>
            <Verify />
        </Suspense>
    )
}

function Verify() {
    const [status, setStatus] = useState<'pending' | 'success' | 'error'>('pending')
    const [message, setMessage] = useState<string>('Verifikacija u toku...')
    const params = new URLSearchParams(useSearchParams())
    const token = params.get('token')

    useEffect(() => {
        const verify = async () => {
            if (token) {
                const error = await verifyUser(token)
                if (error) {
                    setStatus('error')
                    setMessage(error)
                }
                else {
                    setStatus('success')
                    setMessage('Korisnički nalog je aktiviran!')
                }
            }
            else {
                setStatus('pending')
                setMessage('Proverite mail!')
            }
        }

        verify()
    }, [token])

    return (
        <main className='w-full h-full flex justify-center items-center'>
            <div className='w-full max-w-md p-7 bg-white rounded shadow text-center space-y-6'>
                <div className='flex justify-center'>
                    {status == 'pending' && (
                        <InfoIcon className='text-blue-500' style={{ fontSize: '3.5rem' }} aria-hidden='true' />
                    )}
                    {status == 'success' && (
                        <CheckCircleIcon className='text-green-500' style={{ fontSize: '3.5rem' }} aria-hidden='true' />
                    )}
                    {status == 'error' && (
                        <ErrorIcon className='text-red-500' style={{ fontSize: '3.5rem' }} aria-hidden='true' />
                    )}
                </div>
                <h1 className='text-3xl font-bold text-primary'>
                    {status == 'pending' && 'Verifikacija'}
                    {status == 'success' && 'Uspešno!'}
                    {status == 'error' && 'Greška!'}
                </h1>
                <div className='text-xl medium'>{message}</div>
                <div className='pt-4'>
                    {status == 'success' && (
                        <Link href='/pages/auth/login' className='max-w-xs mx-auto block'>
                            <Button>Prijavi Se</Button>
                        </Link>
                    )}
                </div>
            </div>
        </main>
    )
}