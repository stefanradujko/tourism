import 'server-only'

import { JWTPayload, SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { UserRole } from './utils'
import { Role } from '@prisma/client'

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

type SessionPayload = {
    userId: string
    role: string
}

export async function createSession(userId: string, role: string): Promise<void> {
    const session = await encrypt({ userId, role })
    const cookieStore = await cookies()

    cookieStore.set('session', session, {
        httpOnly: true,
        secure: true,
        maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
        sameSite: 'lax',
        path: '/'
    })
}

export async function validateSession(): Promise<UserRole | undefined> {
    const sessionCookie = (await cookies()).get('session')
    if (!sessionCookie) {
        return
    }
    const session = await decrypt(sessionCookie.value) as SessionPayload
    if (!session) {
        return
    }
    return { id: session.userId, role: session.role as Role }
}

export async function deleteSession(): Promise<void> {
    const cookieStore = await cookies()
    cookieStore.delete('session')
}

export async function encrypt(payload: SessionPayload): Promise<string> {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60))
        .sign(encodedKey)
}

export async function decrypt(session: string): Promise<JWTPayload | undefined> {
    try {
        const result = await jwtVerify(session, encodedKey, {
            algorithms: ['HS256'],
        })
        if (!result) {
            return undefined
        }
        return result.payload
    } catch (error) {
        console.log('Failed to verify session:', error)
        return undefined
    }
}