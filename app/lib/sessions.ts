import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { User } from './utils'

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

type SessionPayload = {
    userId: string
    expiresAt: Date
}

export async function createSession(userId: string) {
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    const session = await encrypt({ userId, expiresAt })
    const cookieStore = await cookies()

    cookieStore.set('session', session, {
        httpOnly: true,
        secure: true,
        expires: expiresAt,
        sameSite: 'lax',
        path: '/'
    })
}

export async function validateSession(): Promise<string | null> {
    const sessionCookie = (await cookies()).get('session')
    if (!sessionCookie) {
        return null
    }
    const session = await decrypt(sessionCookie.value) as SessionPayload
    if (!session || session.expiresAt < new Date()) {
        return null
    }
    return session.userId
}

export async function deleteSession() {
    const cookieStore = await cookies()
    cookieStore.delete('session')
}

export async function encrypt(payload: SessionPayload) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(encodedKey)
}

export async function decrypt(session: string) {
    try {
        const { payload } = await jwtVerify(session, encodedKey, {
            algorithms: ['HS256'],
        })
        return payload
    } catch (error) {
        console.log('Failed to verify session')
    }
}