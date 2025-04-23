'use client'

import React, { useState, useEffect } from 'react'
import { validateUser, login } from '@/app/api/actions/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Alert from '@/app/components/ui/alert'
import Loading from '@/app/components/ui/loading'
import Button from '@/app/components/ui/button'
import { LoginData } from '@/app/lib/utils'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import LoginIcon from '@mui/icons-material/Login'

export default function Login() {
    const [isValidating, setIsValidating] = useState(true)
    const [alert, setAlert] = useState<boolean>(false)
    const [pending, setPending] = useState<boolean>(false)
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)
    const router = useRouter()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    useEffect(() => {
        const isLoggedIn = async () => {
            const userRole = await validateUser();
            if (userRole != null) {
                setIsLoggedIn(true)
            }
            else {
                setIsValidating(false)
            }
        }

        isLoggedIn()
    }, [router])

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setPending(true)
        const loginData: LoginData = {
            email: (event.target as HTMLFormElement).email.value,
            password: (event.target as HTMLFormElement).password.value
        }

        if (!emailRegex.test(loginData.email) || !(await login(loginData))) {
            setAlert(true)
            setPending(false)
        }
        else {
            setIsLoggedIn(true)
        }
    }

    return (
        <main className='w-full h-full flex justify-center items-center'>
            {isLoggedIn ? <LoggedInMessage /> : (
                isValidating ? <Loading /> : (
                    <section className='relative w-full max-w-md p-7 bg-white rounded shadow' aria-label='Forma za prijavu'>
                        <form onSubmit={(e) => handleSubmit(e)} className='space-y-5'>
                            <h1 className='text-3xl font-bold text-center text-primary leading-none'>
                                Prijava
                            </h1>
                            <Email />
                            <Password />
                            <Button type='submit' disabled={pending}>
                                <span className='mr-1'>Uloguj Se</span>
                                <LoginIcon aria-hidden='true' />
                            </Button>
                            <Alert enabled={alert} message='Neispravan email ili šifra!' onClose={() => setAlert(false)} />
                            <ForgotPassword />
                            <Register />
                        </form >
                    </section>
                )
            )}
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
    const [showPassword, setShowPassword] = useState<boolean>(false)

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
            <Link href='/pages/forgot-password' className='text-primary hover:underline'>
                Zaboravljena šifra?
            </Link>
        </div>
    )
}

function Register() {
    return (
        <div className='text-center'>
            <span className='mr-1'>Nemate nalog?</span>
            <Link href='/pages/register' className='text-primary hover:underline font-semibold'>
                Registrujte se
            </Link>
        </div>
    )
}

function LoggedInMessage() {
    return (
        <div className='font-bold text-4xl text-primary'>
            Ulogovani ste!
        </div>
    )
}
