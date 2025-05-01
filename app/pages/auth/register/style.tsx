'use client'

import Alert from '@/app/components/ui/alert'
import Button from '@/app/components/ui/button'
import { RegisterData } from '@/app/lib/utils'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import LoginIcon from '@mui/icons-material/Login'
import React from 'react'
import { register } from '@/app/api/actions/auth'

export default function Style() {
    const [alert, setAlert] = React.useState<boolean>(false)
    const [alertMessage, setAlertMessage] = React.useState<string>('')
    const [pending, setPending] = React.useState<boolean>(false)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setPending(true)

        const registerData: RegisterData = {
            email: (event.target as HTMLFormElement).email.value,
            password: (event.target as HTMLFormElement).password.value,
            repeated_password: (event.target as HTMLFormElement).repeated_password.value
        }

        const error = await register(registerData)
        if (error) {
            setAlert(true)
            setAlertMessage(error)
            setPending(false)
        }
    }

    return (
        <main className='w-full h-full flex justify-center items-center'>
            <div className='relative w-full max-w-md p-7 bg-white rounded shadow' aria-label='Forma za prijavu'>
                <form onSubmit={(e) => handleSubmit(e)} className='space-y-5'>
                    <h1 className='text-3xl font-bold text-center leading-none space-y-1.5'>
                        <span>Registracija</span>
                        <div className='h-1 w-20 bg-highlight mx-auto rounded-full' />
                    </h1>
                    <Email />
                    <Password />
                    <RepeatedPassword />
                    <Button type='submit' disabled={pending} className='flex items-center justify-center gap-2'>
                        <span>Registruj Se</span>
                        <LoginIcon aria-hidden='true' />
                    </Button>
                    <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />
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

function RepeatedPassword() {
    const [showPassword, setShowPassword] = React.useState<boolean>(false)

    return (
        <div>
            <label htmlFor='repeated_password' className='font-medium'> Ponovite Šifru </label>
            <div className='relative mt-2'>
                <input
                    id='repeated_password'
                    name='repeated_password'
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