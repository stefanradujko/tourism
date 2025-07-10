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
        <main className='w-full h-full flex justify-center items-center'>
            {success ?
                <Message
                    title='Email poslat'
                    message='Email za resetovanje šifre je poslat na vašu email adresu.'
                    type='success'
                />
                :
                <div className='relative w-full max-w-md p-8 bg-white rounded shadow' aria-label='Forma za prijavu'>
                    <form onSubmit={(e) => handleSubmit(e)} className='space-y-5'>
                        <div className='text-3xl font-bold leading-none space-y-1.5 w-fit mx-auto'>
                            <h1>Zaboravljena Šifra</h1>
                            <Underline />
                        </div>
                        <Email />
                        <Button type='submit' disabled={pending} className='flex items-center justify-center gap-2'>
                            <span>Pošalji</span>
                            <LoginIcon aria-hidden='true' />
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
