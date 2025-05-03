'use server'

import { redirect } from 'next/navigation'
import { createSession, deleteSession, validateSession } from '@/app/lib/sessions'
import { LoginData, RegisterData, UserPassword, UserRole } from '@/app/lib/utils'
import prisma from '@/app/lib/db'
import { Role } from '@prisma/client'
import { sendVerificationEmail } from './email'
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

    if (registerData.password != registerData.repeated_password) {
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

        await prisma.$executeRaw`
        INSERT INTO User_Verification (email, password, token)
        VALUES (${email}, ${hashedPassword}, ${verificationToken})
        ON CONFLICT (email) 
        DO UPDATE SET 
            password = EXCLUDED.password,
            token = EXCLUDED.token
        `

        const link = `http://localhost:3000/pages/auth/verify?token=${verificationToken}`
        sendVerificationEmail(link, email)
    } catch (error) {
        console.error('Greška pri registraciji:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri registraciji!'
    }
    redirect('/pages/auth/verify')
}

export async function verifyUser(token: string): Promise<string | undefined> {
    try {
        const user: User_Verification[] = await prisma.$queryRaw`
        SELECT * 
        FROM User_Verification
        WHERE token = ${token}
        `

        if (user.length == 0) {
            return 'Neispravan token!'
        }

        await prisma.$executeRaw`
        INSERT INTO public.User (email, password, role)
        VALUES (${user[0].email}, ${user[0].password}, 'USER')
        `

        await prisma.$executeRaw`
        DELETE FROM User_Verification
        WHERE token = ${token}
        `
    } catch (error) {
        console.error('Greška pri verifikaciji korisnika:', error instanceof Error ? error.message : 'Unknown error')
        return 'Greška pri verifikaciji korisnika!'
    }
}

export async function login(loginData: LoginData): Promise<string | undefined> {
    const email = loginData.email
    const password = loginData.password
    if (!email || !password) {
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
        WHERE email = ${email}
        `

        if (user.length == 0) {
            return 'Pogrešan email ili šifra!'
        }

        const isValidPassword = await bcrypt.compare(password, user[0].password)
        if (!isValidPassword) {
            return 'Pogrešan email ili šifra!'
        }

        await createSession(user[0].id)
    } catch (error) {
        console.error('Greška pri logovanju:', error)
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
