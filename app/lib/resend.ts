import { CreateEmailResponse, Resend } from 'resend'
import { EmailData } from './utils'

class ResendService {
    private static instance: ResendService
    private resend: Resend
    private maxRetries: number = 3

    private constructor() {
        this.resend = new Resend(process.env.RESEND_API_KEY)
    }

    public static getInstance(): ResendService {
        if (!ResendService.instance) {
            ResendService.instance = new ResendService()
        }
        return ResendService.instance
    }

    public async sendEmailWithRetry(email: EmailData, retries: number = this.maxRetries): Promise<CreateEmailResponse | undefined> {
        try {
            return await this.resend.emails.send({
                from: email.from,
                to: email.to,
                subject: email.subject,
                react: email.react,
                html: email.html,
                text: email.text
            })
        } catch (error) {
            if (retries > 0) {
                await new Promise(r => setTimeout(r, 1000 * Math.pow(2, this.maxRetries - retries)))
                return this.sendEmailWithRetry(email, retries - 1)
            }
            console.error('Failed to send email:', error)
        }
    }
}

export const resendService = ResendService.getInstance()
