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
        <main className='h-full flex justify-center items-center'>
            <div className='w-full max-w-md rounded bg-white shadow-hover p-8 md:px-10 py-9 transition-all duration-200' aria-label='Forma za prijavu'>
                <form onSubmit={(e) => handleSubmit(e)} className='space-y-7'>
                    <div className='text-center space-y-5'>
                        <h1 className='text-4xl font-bold w-fit mx-auto'>
                            Prijava
                            <Underline className='mt-1' />
                        </h1>
                        <p className='text-faint text-sm max-w-2xl'>Dobrodošli nazad! Ulogujte se u svoj nalog.</p>
                    </div>

                    <Email />
                    <Password />

                    <Button
                        type='submit'
                        disabled={pending}
                        className='disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none'
                    >
                        <span className='font-semibold'>{pending ? 'Prijavljivanje...' : 'Uloguj se'}</span>
                        <LoginIcon aria-hidden='true' className='py-0.5 ml-1' />
                    </Button>

                    <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />

                    <div className='space-y-4'>
                        <ForgotPassword />
                        <Register />
                    </div>
                </form>
            </div>
        </main >
    )
}

function Email() {
    return (
        <div className='space-y-2.5'>
            <label htmlFor='email' className='font-semibold'>
                Email adresa
            </label>
            <div className='relative'>
                <input
                    id='email'
                    name='email'
                    type='text'
                    className='w-full px-5 py-4 bg-gray-50/50 border hover:shadow-hover rounded transition-all duration-200 focus:bg-white'
                    placeholder='Unesite Vašu email adresu'
                    required
                    aria-required='true'
                    autoComplete='email'
                />
            </div>
        </div>
    )
}

function Password() {
    const [showPassword, setShowPassword] = React.useState<boolean>(false)

    return (
        <div className='space-y-2.5'>
            <label htmlFor='password' className='font-semibold'>
                Šifra
            </label>
            <div className='relative'>
                <input
                    id='password'
                    name='password'
                    type={showPassword ? 'text' : 'password'}
                    className='w-full px-5 py-4 pr-14 bg-gray-50/50 border hover:shadow-hover rounded transition-all duration-200 focus:bg-white'
                    placeholder='Unesite vašu šifru'
                    required
                    aria-required='true'
                    autoComplete='current-password'
                />
                <button
                    type='button'
                    className='absolute top-1/2 -translate-y-1/2 right-5 text-icon hover:text-primary transition-colors duration-200'
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sakrij šifru' : 'Prikaži šifru'}
                >
                    {showPassword ? <VisibilityIcon fontSize='small' /> : <VisibilityOffIcon fontSize='small' />}
                </button>
            </div>
        </div>
    )
}

function ForgotPassword() {
    return (
        <div className='text-center'>
            <Link
                href='/pages/auth/forgot-password'
                className='text-sm text-primary hover:underline font-medium'
            >
                Zaboravili ste šifru?
            </Link>
        </div>
    )
}

function Register() {
    return (
        <div className='text-center'>
            <span className='mr-1.5'>Nemate nalog?</span>
            <Link
                href='/pages/auth/register'
                className='text-primary font-semibold hover:underline'
            >
                Registrujte se ovde
            </Link>
        </div>
    )
}