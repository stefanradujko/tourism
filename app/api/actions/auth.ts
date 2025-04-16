'use server'

import { redirect } from 'next/navigation'
import { createSession, deleteSession, validateSession } from '@/app/lib/sessions'
import { UserRole } from '@/app/lib/utils'
import prisma from '@/app/lib/db'
import { Role } from '@prisma/client'

type State = {
    message: string
}

export async function login(prevState: State | undefined, formData: FormData): Promise<State> {
    const email = formData.get('email')
    const password = formData.get('password')
    if (!email || !password) {
        return { message: 'Email i lozinka su obavezni!' }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.toString())) {
        return { message: "Unesite ispravnu email adresu!" }
    }

    const user: UserRole[] = await prisma.$queryRaw`
    SELECT id, role
    FROM public.User
    WHERE email = ${email} AND password = ${password}
    `

    if (user.length == 0) {
        return { message: 'Neispravan email ili lozinka!' }
    }
    await createSession(user[0].id)

    if (user[0].role == 'VENDOR') {
        redirect('/pages/dashboard')
    }
    else {
        redirect('/')
    }
}

export async function logout() {
    await deleteSession()
    redirect('/pages/login')
}

export async function validateUser(): Promise<Role | null> {
    const userId = await validateSession()
    if (!userId) {
        return null
    }

    const user: { role: Role }[] = await prisma.$queryRaw`
    SELECT role
    FROM public.User
    WHERE id = ${userId}::uuid
    `

    if (user.length == 0) {
        return null
    }
    return user[0].role
}

export async function getUserId(): Promise<string | null> {
    const userId = await validateSession()
    if (!userId) {
        return null
    }

    const user: { id: string }[] = await prisma.$queryRaw`
    SELECT id
    FROM public.User
    WHERE id = ${userId}::uuid
    `

    if (user.length == 0) {
        return null
    }
    return user[0].id
}
