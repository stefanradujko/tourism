'use server'

import { render } from '@react-email/render'
import { EmailData } from '@/app/lib/utils'
import { resendService } from '@/app/lib/resend'
import { ForgotPasswordEmail, VerificationEmail } from '@/app/lib/email-templates'

export async function sendVerificationEmail(link: string, receiverEmail: string) {
    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Email Verification',
        react: VerificationEmail({ link }),
        html: await render(VerificationEmail({ link })),
        text: await render(VerificationEmail({ link }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}

export async function sendForgotPasswordEmail(link: string, receiverEmail: string) {
    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Forgot Password',
        react: ForgotPasswordEmail({ link }),
        html: await render(ForgotPasswordEmail({ link })),
        text: await render(ForgotPasswordEmail({ link }), { plainText: true })
    }

    await resendService.sendEmailWithRetry(email)
}
