'use client'

import Alert from '@/app/components/ui/alert'
import Button from '@/app/components/ui/button'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import LoginIcon from '@mui/icons-material/Login'
import React from 'react'
import Underline from '@/app/components/ui/underline'
import { ResetPasswordData } from '@/app/lib/utils'
import { resetPassword } from '@/app/api/actions/auth'
import { useSearchParams } from 'next/navigation'
import Message from '@/app/components/ui/message'
import Link from 'next/link'

export default function Style() {
    const [alert, setAlert] = React.useState<boolean>(false)
    const [alertMessage, setAlertMessage] = React.useState<string>('')
    const [pending, setPending] = React.useState<boolean>(false)
    const [success, setSuccess] = React.useState<boolean>(false)

    const params = new URLSearchParams(useSearchParams())
    const token = params.get('token')
    const email = params.get('email')

    if (!token || !email) {
        return <Message title='Verifikacija' message='Proverite mail!' type='info' />
    }

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setPending(true)

        const resetPasswordData: ResetPasswordData = {
            email: email,
            password: (event.target as HTMLFormElement).password.value,
            repeatedPassword: (event.target as HTMLFormElement).repeatedPassword.value,
            token: token,
        }

        const error = await resetPassword(resetPasswordData)
        if (error) {
            setAlert(true)
            setAlertMessage(error)
            setPending(false)
            return
        }

        setSuccess(true)
    }

    return (
        <main className='w-full h-full flex justify-center items-center'>
            {success ?
                <div className='flex flex-col gap-5'>
                    <Message title='Uspeh!' message='Vaša šifra je uspešno promenjena!' type='success' />
                    <Link href='/pages/auth/login'>
                        <Button type='button' className='flex items-center justify-center gap-2'>
                            <span>Prijavi Se</span>
                            <LoginIcon aria-hidden='true' />
                        </Button>
                    </Link>
                </div>
                :
                <div className='relative w-full max-w-md p-8 bg-white rounded shadow' aria-label='Forma za prijavu'>
                    <form onSubmit={(e) => handleSubmit(e)} className='space-y-5'>
                        <div className='text-3xl font-bold leading-none space-y-1.5 w-fit mx-auto'>
                            <h1>Promena Šifre</h1>
                            <Underline />
                        </div>
                        <Password />
                        <RepeatedPassword />
                        <Button type='submit' disabled={pending} className='flex items-center justify-center gap-2'>
                            <span>Promeni Šifru</span>
                            <LoginIcon aria-hidden='true' />
                        </Button>
                        <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />
                    </form >
                </div>
            }
        </main>
    )
}

function Password() {
    const [showPassword, setShowPassword] = React.useState<boolean>(false)

    return (
        <div>
            <label htmlFor='password' className='font-medium'> Šifra </label>
            <div className='relative mt-2'>
                <input
                    id='password'
                    name='password'
                    type={showPassword ? 'text' : 'password'}
                    className='w-full px-4 py-3 border rounded hover:border-primary focus:outline-none focus:border-primary'
                    required
                    aria-required='true'
                    autoComplete='current-password'
                />
                <button
                    type='button'
                    className='absolute top-1/2 -translate-y-1/2 right-4 text-faint'
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sakrij šifru' : 'Prikaži šifru'}
                >
                    {showPassword ? <VisibilityIcon /> : <VisibilityOffIcon />}
                </button>
            </div>
        </div>
    )
}

function RepeatedPassword() {
    const [showPassword, setShowPassword] = React.useState<boolean>(false)

    return (
        <div>
            <label htmlFor='repeatedPassword' className='font-medium'> Ponovite Šifru </label>
            <div className='relative mt-2'>
                <input
                    id='repeatedPassword'
                    name='repeatedPassword'
                    type={showPassword ? 'text' : 'password'}
                    className='w-full px-4 py-3 border rounded hover:border-primary focus:outline-none focus:border-primary'
                    required
                    aria-required='true'
                />
                <button
                    type='button'
                    className='absolute top-1/2 -translate-y-1/2 right-4 text-faint'
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sakrij šifru' : 'Prikaži šifru'}
                >
                    {showPassword ? <VisibilityIcon /> : <VisibilityOffIcon />}
                </button>
            </div>
        </div>
    )
}