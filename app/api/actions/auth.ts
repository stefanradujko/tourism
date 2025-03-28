'use server'

import { redirect } from "next/navigation"
import { createSession, deleteSession, validateSession } from "../../lib/sessions"
import { User } from "@/app/lib/utils"
import prisma from "@/app/lib/db"

type FormState = {
    message: string
}

export async function login(prevState: FormState | undefined, formData: FormData) {
    const email = formData.get('email')
    const password = formData.get('password')
    if (!email || !password) {
        return { message: "Email i lozinka su obavezni!" }
    }

    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    // if (!emailRegex.test(email.toString())) {
    //     return { message: "Unesite ispravnu email adresu!" }
    // }
    // if (password.toString().length < 6) {
    //     return { message: "Lozinka je prekratka!" }
    // }

    const user: User[] = await prisma.$queryRaw`
    SELECT id, role
    FROM public.User
    WHERE email = ${email} AND password = ${password}
    `

    if (user.length == 0) {
        return { message: "Neispravan email ili lozinka!" }
    }

    await createSession(user[0].id)
    if (user[0].role == "VENDOR")
        redirect('/pages/dashboard')
    else
        redirect('/')
}

export async function logout() {
    await deleteSession()
    redirect('/pages/login')
}

export async function isVendor() {
    const userId = await validateSession()
    if (!userId) {
        return false
    }
    const user: { role: string }[] = await prisma.$queryRaw`
    SELECT role
    FROM public.User
    WHERE id = ${userId}::uuid
    `
    if (user.length == 0) {
        return false
    }
    return user[0].role == "VENDOR"
}

export async function getVendorId() {
    const userId = await validateSession()
    if (!userId) {
        return null
    }
    return userId
}

export async function isUser() {
    const userId = await validateSession()
    if (!userId) {
        return false
    }
    const user: { role: string }[] = await prisma.$queryRaw`
    SELECT role
    FROM public.User
    WHERE id = ${userId}::uuid
    `
    if (user.length == 0) {
        return false
    }
    return user[0].role == "USER"
}
