'use client'

import Alert from '@/app/components/ui/alert'
import Button from '@/app/components/ui/button'
import LoginIcon from '@mui/icons-material/Login'
import React from 'react'
import { forgotPassword } from '@/app/api/actions/auth'
import Underline from '@/app/components/ui/underline'
import Message from '@/app/components/ui/message'

export default function Style() {
    const [alert, setAlert] = React.useState<boolean>(false)
    const [alertMessage, setAlertMessage] = React.useState<string>('')
    const [pending, setPending] = React.useState<boolean>(false)
    const [success, setSuccess] = React.useState<boolean>(false)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setPending(true)

        const email = (event.target as HTMLFormElement).email.value

        const error = await forgotPassword(email)
        if (error) {
            setAlert(true)
            setAlertMessage(error)
            setPending(false)
        }
        else {
            setSuccess(true)
        }
    }

    return (
        <main className='h-full flex justify-center items-center'>
            {success ?
                <Message
                    title='Email poslat'
                    message='Email za resetovanje šifre je poslat na vašu email adresu.'
                    type='success'
                />
                :
                <div className='w-full max-w-md rounded bg-white shadow-hover p-8 md:px-10 py-9 transition-all duration-200' aria-label='Forma za promenu šifre'>
                    <form onSubmit={(e) => handleSubmit(e)} className='space-y-7'>
                        <div className='text-center space-y-4'>
                            <h1 className='text-4xl font-bold w-fit mx-auto'>
                                Zaboravljena Šifra
                                <Underline className='mt-1' />
                            </h1>
                            <p className='text-faint text-sm max-w-2xl'>Unesite vašu email adresu da biste resetovali šifru.</p>
                        </div>

                        <Email />

                        <Button
                            type='submit'
                            disabled={pending}
                            className='disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none'
                        >
                            <span className='font-semibold'>{pending ? 'Šalje se...' : 'Pošalji'}</span>
                            <LoginIcon aria-hidden='true' className='pb-0.5 ml-1' />
                        </Button>

                        <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />
                    </form>
                </div>
            }
        </main>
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
