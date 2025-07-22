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
        <main className='h-full flex justify-center items-center'>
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
                <div className='w-full max-w-md rounded bg-white shadow-hover p-8 md:px-10 py-9 transition-all duration-200' aria-label='Forma za resetovanje šifre'>
                    <form onSubmit={(e) => handleSubmit(e)} className='space-y-7'>
                        <div className='text-center space-y-4'>
                            <h1 className='text-4xl font-bold w-fit mx-auto'>
                                Promena Šifre
                                <Underline className='mt-1' />
                            </h1>
                            <p className='text-faint text-sm max-w-2xl'>Unesite vašu novu šifru da biste pristupili nalogu.</p>
                        </div>

                        <div className='space-y-6'>
                            <Password />
                            <RepeatedPassword />
                        </div>

                        <Button
                            type='submit'
                            disabled={pending}
                            className='disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none'
                        >
                            <span className='font-semibold'>{pending ? 'Menjanje...' : 'Promeni Šifru'}</span>
                            <LoginIcon aria-hidden='true' className='pb-0.5 ml-1' />
                        </Button>

                        <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />
                    </form>
                </div>
            }
        </main>
    )
}

function Password() {
    const [showPassword, setShowPassword] = React.useState<boolean>(false)

    return (
        <div className='space-y-2.5'>
            <label htmlFor='password' className='font-semibold'>
                Nova Šifra
            </label>
            <div className='relative'>
                <input
                    id='password'
                    name='password'
                    type={showPassword ? 'text' : 'password'}
                    className='w-full px-5 py-4 pr-14 bg-gray-50/50 border hover:shadow-hover rounded transition-all duration-200 focus:bg-white'
                    placeholder='Unesite novu šifru'
                    required
                    aria-required='true'
                    autoComplete='new-password'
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

function RepeatedPassword() {
    const [showPassword, setShowPassword] = React.useState<boolean>(false)

    return (
        <div className='space-y-2.5'>
            <label htmlFor='repeatedPassword' className='font-semibold'>
                Ponovite Novu Šifru
            </label>
            <div className='relative'>
                <input
                    id='repeatedPassword'
                    name='repeatedPassword'
                    type={showPassword ? 'text' : 'password'}
                    className='w-full px-5 py-4 pr-14 bg-gray-50/50 border hover:shadow-hover rounded transition-all duration-200 focus:bg-white'
                    placeholder='Ponovite novu šifru'
                    required
                    aria-required='true'
                    autoComplete='new-password'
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