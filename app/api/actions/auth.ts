'use server'

import { redirect } from 'next/navigation'
import { createSession, deleteSession, validateSession } from '@/app/lib/sessions'
import { LoginData, UserRole } from '@/app/lib/utils'
import prisma from '@/app/lib/db'
import { Role } from '@prisma/client'

export async function login(loginData: LoginData): Promise<boolean> {
    const email = loginData.email
    const password = loginData.password
    if (!email || !password) {
        return false
    }

    const user: UserRole[] = await prisma.$queryRaw`
    SELECT id, role
    FROM public.User
    WHERE email = ${email} AND password = ${password}
    `

    if (user.length == 0) {
        return false
    }
    await createSession(user[0].id)

    return true
    // if (user[0].role == 'VENDOR') {
    //     redirect('/pages/dashboard')
    // }
    // else {
    //     redirect('/')
    // }
}

export async function logout() {
    await deleteSession()
    redirect('/pages/login')
}

export async function validateUser(): Promise<Role | undefined> {
    const userId = await validateSession()
    if (!userId) {
        return
    }

    const user: { role: Role }[] = await prisma.$queryRaw`
    SELECT role
    FROM public.User
    WHERE id = ${userId}::uuid
    `

    if (user.length == 0) {
        return
    }
    return user[0].role
}

export async function getUserId(): Promise<string | undefined> {
    const userId = await validateSession()
    if (!userId) {
        return
    }

    const user: { id: string }[] = await prisma.$queryRaw`
    SELECT id
    FROM public.User
    WHERE id = ${userId}::uuid
    `

    if (user.length == 0) {
        return
    }
    return user[0].id
}
