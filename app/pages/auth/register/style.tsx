'use client'

import Alert from '@/app/components/ui/alert'
import Button from '@/app/components/ui/button'
import Checkbox from '@/app/components/ui/checkbox'
import { RegisterData, CheckboxOption, Variable } from '@/app/lib/utils'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import LoginIcon from '@mui/icons-material/Login'
import React from 'react'
import { register } from '@/app/api/actions/auth'
import Underline from '@/app/components/ui/underline'

export default function Style() {
    const [alert, setAlert] = React.useState<boolean>(false)
    const [alertMessage, setAlertMessage] = React.useState<string>('')
    const [pending, setPending] = React.useState<boolean>(false)
    const [termsAccepted, setTermsAccepted] = React.useState<boolean>(false)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (!termsAccepted) {
            return
        }

        setPending(true)

        const registerData: RegisterData = {
            email: (event.target as HTMLFormElement).email.value,
            password: (event.target as HTMLFormElement).password.value,
            repeatedPassword: (event.target as HTMLFormElement).repeatedPassword.value
        }

        const error = await register(registerData)
        if (error) {
            setAlert(true)
            setAlertMessage(error)
            setPending(false)
        }
    }

    return (
        <main className='h-full flex justify-center items-center'>
            <div className='w-full max-w-md rounded bg-white border p-8 md:px-10 py-9 transition-all duration-200' aria-label='Forma za registraciju'>
                <form onSubmit={(e) => handleSubmit(e)} className='space-y-6'>
                    <div className='text-center space-y-4'>
                        <h1 className='text-3xl font-bold w-fit mx-auto'>
                            Registracija
                            <Underline className='mt-1' />
                        </h1>
                        <p className='text-faint text-sm max-w-2xl'>Kreirajte novi nalog da biste pristupili platformi.</p>
                    </div>

                    <Email />
                    <Password />
                    <RepeatedPassword />
                    <Footer checked={new Variable(termsAccepted, setTermsAccepted)} pending={pending} />


                    <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />
                </form>
            </div>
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
                    className='w-full px-5 py-4 bg-gray-50/50 border hover:shadow-hover rounded transition-all duration-300 focus:bg-white'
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
                    className='w-full px-5 py-4 pr-14 bg-gray-50/50 border hover:shadow-hover rounded transition-all duration-300 focus:bg-white'
                    placeholder='Unesite vašu šifru'
                    required
                    aria-required='true'
                    autoComplete='new-password'
                />
                <button
                    type='button'
                    className='absolute top-1/2 -translate-y-1/2 right-5 text-icon hover:text-primary transition-colors duration-150'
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
                Ponovite Šifru
            </label>
            <div className='relative'>
                <input
                    id='repeatedPassword'
                    name='repeatedPassword'
                    type={showPassword ? 'text' : 'password'}
                    className='w-full px-5 py-4 pr-14 bg-gray-50/50 border hover:shadow-hover rounded transition-all duration-300 focus:bg-white'
                    placeholder='Ponovite vašu šifru'
                    required
                    aria-required='true'
                    autoComplete='new-password'
                />
                <button
                    type='button'
                    className='absolute top-1/2 -translate-y-1/2 right-5 text-icon hover:text-primary transition-colors duration-150'
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sakrij šifru' : 'Prikaži šifru'}
                >
                    {showPassword ? <VisibilityIcon fontSize='small' /> : <VisibilityOffIcon fontSize='small' />}
                </button>
            </div>
        </div>
    )
}

function Footer({ checked, pending }: { checked: Variable<boolean>, pending: boolean }) {
    return (
        <div className='space-y-6'>
            <div className='flex items-center gap-4'>
                <Checkbox
                    id='terms'
                    option={new CheckboxOption(checked)}
                    className='shadow-none hover:shadow-none !w-fit !py-0 !px-0 !rounded-md'
                />
                <div className='text-sm text-faint'>
                    Prihvatam{' '}
                    <a
                        href='/pages/legal/terms-and-conditions'
                        className='text-primary hover:underline'
                        target='_blank'
                        rel='noopener noreferrer'
                    >
                        uslove korišćenja
                    </a>
                    {' '}i{' '}
                    <a
                        href='/pages/legal/privacy-policy'
                        className='text-primary hover:underline'
                        target='_blank'
                        rel='noopener noreferrer'
                    >
                        politiku privatnosti
                    </a>
                </div>
            </div>
            <Button
                type='submit'
                disabled={pending || !checked.get}
            >
                <div className='flex items-center justify-center gap-1'>
                    <span>{pending ? 'Registrovanje...' : 'Registruj se'}</span>
                    <LoginIcon aria-hidden='true' fontSize='small' />
                </div>
            </Button>
        </div>
    )
}