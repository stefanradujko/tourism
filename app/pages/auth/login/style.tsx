'use client'

import Link from 'next/link'
import Alert from '@/app/components/ui/alert'
import Button from '@/app/components/ui/button'
import { LoginData } from '@/app/lib/utils'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import LoginIcon from '@mui/icons-material/Login'
import React from 'react'
import { login } from '@/app/api/actions/auth'
import Underline from '@/app/components/ui/underline'

export default function Style() {
    const [alert, setAlert] = React.useState<boolean>(false)
    const [alertMessage, setAlertMessage] = React.useState<string>('')
    const [pending, setPending] = React.useState<boolean>(false)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setPending(true)

        const loginData: LoginData = {
            email: (event.target as HTMLFormElement).email.value,
            password: (event.target as HTMLFormElement).password.value
        }

        const error = await login(loginData)
        if (error) {
            setAlert(true)
            setAlertMessage(error)
            setPending(false)
        }
    }

    return (
        <main className='w-full h-full flex justify-center items-center'>
            <div className='relative w-full max-w-md p-8 bg-white rounded shadow' aria-label='Forma za prijavu'>
                <form onSubmit={(e) => handleSubmit(e)} className='space-y-5'>
                    <div className='text-3xl font-bold leading-none space-y-1.5 w-fit mx-auto'>
                        <h1>Prijava</h1>
                        <Underline />
                    </div>
                    <Email />
                    <Password />
                    <Button type='submit' disabled={pending} className='flex items-center justify-center gap-2'>
                        <span>Uloguj Se</span>
                        <LoginIcon aria-hidden='true' />
                    </Button>
                    <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />
                    <ForgotPassword />
                    <Register />
                </form >
            </div>
        </main>
    )
}

function Email() {
    return (
        <div>
            <label htmlFor='email' className='font-medium'> Email </label>
            <input
                id='email'
                name='email'
                type='text'
                className='w-full px-4 py-3 border rounded hover:border-primary focus:outline-none focus:border-primary mt-2'
                required
                aria-required='true'
                autoComplete='email'
            />
        </div>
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

function ForgotPassword() {
    return (
        <div>
            <Link href='/pages/auth/forgot-password' className='text-primary hover:underline'>
                Zaboravljena šifra?
            </Link>
        </div>
    )
}

function Register() {
    return (
        <div className='text-center'>
            <span className='mr-1'>Nemate nalog?</span>
            <Link href='/pages/auth/register' className='text-primary hover:underline font-semibold'>
                Registruj se
            </Link>
        </div>
    )
}