import { google, gmail_v1 } from 'googleapis'
// import pdf from 'pdf-parse' // Disabled due to test file issue

type GmailClientOptions = {
    clientId: string
    clientSecret: string
    redirectUri: string
    refreshToken: string
    userId?: string
}

export function createGmailClient(options: GmailClientOptions) {
    const oauth2Client = new google.auth.OAuth2(
        options.clientId,
        options.clientSecret,
        options.redirectUri
    )

    oauth2Client.setCredentials({ refresh_token: options.refreshToken })
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client })

    async function ensureLabels(labelNames: string[]): Promise<Record<string, string>> {
        const { data } = await gmail.users.labels.list({ userId: options.userId ?? 'me' })
        const existing = new Map((data.labels ?? []).map(l => [l.name, l.id] as const))
        const idByName: Record<string, string> = {}
        for (const name of labelNames) {
            const existingId = existing.get(name)
            if (existingId) {
                idByName[name] = existingId
                continue
            }
            const created = await gmail.users.labels.create({
                userId: options.userId ?? 'me',
                requestBody: { name, labelListVisibility: 'labelShow', messageListVisibility: 'show' }
            })
            if (created.data.id) idByName[name] = created.data.id
        }
        return idByName
    }

    async function searchMessages(q: string, maxResults: number = 50): Promise<gmail_v1.Schema$Message[]> {
        const res = await gmail.users.messages.list({ userId: options.userId ?? 'me', q, maxResults })
        const messages = res.data.messages ?? []
        if (messages.length === 0) return []
        const full: gmail_v1.Schema$Message[] = []
        for (const m of messages) {
            if (!m.id) continue
            const msg = await gmail.users.messages.get({ userId: options.userId ?? 'me', id: m.id })
            full.push(msg.data)
        }
        return full
    }

    async function listPdfAttachments(message: gmail_v1.Schema$Message) {
        const parts = message.payload?.parts ?? []
        const pdfs = parts.filter(p => (p.mimeType === 'application/pdf') && p.body?.attachmentId)
        return pdfs.map(p => ({
            attachmentId: p.body?.attachmentId as string,
            filename: p.filename ?? 'attachment.pdf',
            mimeType: p.mimeType as string
        }))
    }

    async function downloadAttachment(messageId: string, attachmentId: string): Promise<Buffer | undefined> {
        const res = await gmail.users.messages.attachments.get({
            userId: options.userId ?? 'me',
            messageId,
            id: attachmentId
        })
        const data = res.data.data
        if (!data) return undefined
        return Buffer.from(data, 'base64')
    }

    async function addLabels(messageId: string, labelIds: string[]) {
        await gmail.users.messages.modify({
            userId: options.userId ?? 'me',
            id: messageId,
            requestBody: { addLabelIds: labelIds }
        })
    }

    // async function parsePdf(buffer: Buffer): Promise<string> {
    //     // Temporarily disabled due to pdf-parse test file issue
    //     throw new Error('PDF parsing temporarily disabled')
    // }

    return {
        gmail,
        ensureLabels,
        searchMessages,
        listPdfAttachments,
        downloadAttachment,
        addLabels
        // parsePdf // Temporarily disabled
    }
}

export function getEnvGmailClient() {
    const clientId = process.env.GMAIL_CLIENT_ID as string
    const clientSecret = process.env.GMAIL_CLIENT_SECRET as string
    const redirectUri = process.env.GMAIL_REDIRECT_URI as string
    const refreshToken = process.env.GMAIL_REFRESH_TOKEN as string
    const userId = process.env.GMAIL_USER_ID as string | undefined
    if (!clientId || !clientSecret || !redirectUri || !refreshToken) {
        throw new Error('Missing Gmail OAuth env vars')
    }
    return createGmailClient({ clientId, clientSecret, redirectUri, refreshToken, userId })
}


