'use server'

import { render } from '@react-email/render'
import { EmailData } from '@/app/lib/utils'
import { resendService } from '@/app/lib/resend'
import { VerificationEmail } from '@/app/lib/email-templates'

export async function sendVerificationEmail(link: string, receiverEmail: string) {
    const email: EmailData = {
        from: 'noreply@notifications.runotech.com',
        to: receiverEmail,
        subject: 'Email Verification',
        react: VerificationEmail({ link }),
        html: await render(VerificationEmail({ link })),
        text: await render(VerificationEmail({ link }), { plainText: true })
    }

    const response = await resendService.sendEmailWithRetry(email)
    console.log(response)
}