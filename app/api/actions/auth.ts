'use server'

import { redirect } from 'next/navigation'
import { createSession, deleteSession, validateSession } from '@/app/lib/sessions'
import { LoginData, RegisterData, ResetPasswordData, UserPassword, UserRole, VerifyEmailData } from '@/app/lib/utils'
import prisma from '@/app/lib/db'
import { Role } from '@prisma/client'
import { sendForgotPasswordEmail, sendVerificationEmail } from './email'
import { randomBytes } from 'crypto'
import { User_Verification } from '@prisma/client'
import bcrypt from 'bcryptjs'

export async function register(registerData: RegisterData): Promise<string | undefined> {
    const email = registerData.email
    const password = registerData.password

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(registerData.email)) {
        return 'Neispravan email!'
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/
    if (!passwordRegex.test(registerData.password)) {
        return 'Šifra mora biti duža od 8 karaktera i sadržati bar jedno veliko slovo, jedno malo slovo, jedan broj i jedan specijalni karakter!'
    }

    if (registerData.password != registerData.repeatedPassword) {
        return 'Šifre moraju biti iste!'
    }

    try {
        const user: UserRole[] = await prisma.$queryRaw`
        SELECT id, role
        FROM public.User
        WHERE email = ${email}
        `

        if (user.length > 0) {
            return 'Korisnik već postoji!'
        }

        const verificationToken: string = randomBytes(32).toString('hex')
        const hashedPassword = bcrypt.hashSync(password, 10)
        const hashedToken = bcrypt.hashSync(verificationToken, 10)

        await prisma.$executeRaw`
        INSERT INTO User_Verification (email, password, token)
        VALUES (${email}, ${hashedPassword}, ${hashedToken})
        ON CONFLICT (email) 
        DO UPDATE SET 
            password = EXCLUDED.password,
            token = EXCLUDED.token
        `

        const link = `http://pickandtravel.com/pages/auth/verify?email=${email}&token=${verificationToken}`
        sendVerificationEmail(link, email)
    } catch (error) {
        console.error('Greška pri registraciji:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri registraciji!'
    }
    redirect('/pages/auth/verify')
}

export async function verifyEmail(verifyEmailData: VerifyEmailData): Promise<string | undefined> {
    try {
        const user: User_Verification[] = await prisma.$queryRaw`
        SELECT * 
        FROM User_Verification
        WHERE email = ${verifyEmailData.email}
        `

        if (user.length == 0) {
            return 'Neispravan email!'
        }

        const isValidToken = await bcrypt.compare(verifyEmailData.token, user[0].token)
        if (!isValidToken) {
            return 'Neispravan token!'
        }

        await prisma.$executeRaw`
        INSERT INTO public.User (email, password, role)
        VALUES (${user[0].email}, ${user[0].password}, 'USER')
        `

        await prisma.$executeRaw`
        DELETE FROM User_Verification
        WHERE email = ${verifyEmailData.email}
        `
    } catch (error) {
        console.error('Greška pri verifikaciji korisnika:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri verifikaciji korisnika!'
    }
}

export async function login(loginData: LoginData): Promise<string | undefined> {
    if (!loginData.email || !loginData.password) {
        return 'Greška pri logovanju!'
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(loginData.email)) {
        return 'Neispravan email!'
    }

    try {
        const user: UserPassword[] = await prisma.$queryRaw`
        SELECT id, password
        FROM public.User
        WHERE email = ${loginData.email}
        `

        if (user.length == 0) {
            return 'Pogrešan email ili šifra!'
        }

        const isValidPassword = await bcrypt.compare(loginData.password, user[0].password)
        if (!isValidPassword) {
            return 'Pogrešan email ili šifra!'
        }

        await createSession(user[0].id)
    } catch (error) {
        console.error('Greška pri logovanju:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri logovanju!'
    }
    redirect('/pages/reservations')
}

export async function logout(): Promise<void> {
    await deleteSession()
    redirect('/pages/auth/login')
}

export async function validateUser(): Promise<Role | undefined> {
    const userId = await validateSession()
    if (!userId) {
        return
    }

    try {
        const user: { role: Role }[] = await prisma.$queryRaw`
        SELECT role
        FROM public.User
        WHERE id = ${userId}::uuid
        `

        if (user.length == 0) {
            return
        }
        return user[0].role
    } catch (error) {
        console.error('Greška pri dobijanju uloge korisnika:', error instanceof Error ? error.message : 'Unknown error')
    }
}

export async function getUserId(): Promise<string | undefined> {
    const userId = await validateSession()
    if (!userId) {
        return
    }

    try {
        const user: { id: string }[] = await prisma.$queryRaw`
        SELECT id
        FROM public.User
        WHERE id = ${userId}::uuid
        `

        if (user.length == 0) {
            return
        }
        return user[0].id
    } catch (error) {
        console.error('Greška pri dobijanju ID-a korisnika:', error instanceof Error ? error.message : 'Unknown error')
    }
}

export async function forgotPassword(email: string): Promise<string | undefined> {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
        return 'Neispravan email!'
    }

    try {
        const user: UserPassword[] = await prisma.$queryRaw`
        SELECT id, password
        FROM public.User
        WHERE email = ${email}
        `

        if (user.length == 0) {
            return
        }

        const verificationToken: string = randomBytes(32).toString('hex')
        const hashedToken = bcrypt.hashSync(verificationToken, 10)

        await prisma.$executeRaw`
        INSERT INTO Password_Reset (email, token)
        VALUES (${email}, ${hashedToken})
        ON CONFLICT (email) 
        DO UPDATE SET 
            token = EXCLUDED.token
        `

        const link = `http://pickandtravel.com/pages/auth/reset-password?email=${email}&token=${verificationToken}`
        sendForgotPasswordEmail(link, email)
    } catch (error) {
        console.error('Greška pri resetovanju šifre:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri resetovanju šifre!'
    }
}

export async function resetPassword(resetPasswordData: ResetPasswordData): Promise<string | undefined> {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/
    if (!passwordRegex.test(resetPasswordData.password)) {
        return 'Šifra mora biti duža od 8 karaktera i sadržati bar jedno veliko slovo, jedno malo slovo, jedan broj i jedan specijalni karakter!'
    }

    if (resetPasswordData.password != resetPasswordData.repeatedPassword) {
        return 'Šifre moraju biti iste!'
    }

    try {
        const token: { token: string, created_at: Date }[] = await prisma.$queryRaw`
        SELECT token, created_at
        FROM Password_Reset
        WHERE email = ${resetPasswordData.email}
        `

        if (token.length == 0) {
            return 'Neispravan email!'
        }

        const isValidToken = await bcrypt.compare(resetPasswordData.token, token[0].token)
        if (!isValidToken) {
            return 'Neispravan token!'
        }

        const tokenCreatedAt = new Date(token[0].created_at).getTime()
        const twoDaysAgo = Date.now() - 1000 * 60 * 60 * 48
        if (tokenCreatedAt < twoDaysAgo) {
            await prisma.$executeRaw`
            DELETE FROM Password_Reset
            WHERE email = ${resetPasswordData.email}
            `
            return 'Token je istekao!'
        }

        const hashedPassword = bcrypt.hashSync(resetPasswordData.password, 10)

        await prisma.$executeRaw`
        UPDATE public.User
        SET password = ${hashedPassword}
        WHERE email = ${resetPasswordData.email}
        `

        await prisma.$executeRaw`
        DELETE FROM Password_Reset
        WHERE email = ${resetPasswordData.email}
        `
    } catch (error) {
        console.error('Greška pri promeni šifre:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri promeni šifre!'
    }
}