import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const REQUIRED_HEADER = 'x-cron-secret'

// Try to extract a numeric value from the column named "Isplate" in a simple
// one-row table. We assume columns are separated by 2+ spaces once text is
// linearized. If found, returns both the raw string and a normalized number.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function extractIsplateAmount(pdfText: string): { raw: string, amount: number } | undefined {
    if (!pdfText) return undefined

    // Normalize lines and unicode spaces (NBSP, thin space, etc.)
    const normalizeSpaces = (s: string) => s.replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
    const lines = normalizeSpaces(pdfText.replace(/\r/g, ''))
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0)
    if (lines.length === 0) return undefined

    // Find transaction table header: must contain date + description + amount columns
    // This skips summary lines like "Ukupno isplata" and balance lines like "Prethodno stanje"
    let headerStart = -1
    for (let i = 0; i < lines.length; i++) {
        const l = lines[i]
        const hasDateColumn = /Datum|Date/i.test(l)
        const hasDescColumn = /Opis|Description/i.test(l)
        const hasAmountColumns = /\bIsplate\b|\bDebit\b|\bUplate\b|\bCredit\b/i.test(l)
        
        // Transaction table header must have all three
        if (hasDateColumn && hasDescColumn && hasAmountColumns) {
            headerStart = i
            break
        }
    }
    if (headerStart === -1) return undefined

    // After the header block, rows may span multiple lines. We accumulate until we see
    // a line ending with two localized numbers (Debit and Credit). Example: "13,800.00 0.00".
    // Based on provided samples, the order appears to be: Debit (Isplate) first, then Credit (Uplate).
    // Match two monetary numbers at line end, allowing optional whitespace between them and requiring decimals
    // Handles cases like "13,800.000.00" (no space) or "13 800,00 0,00"
    const numberPairRegex = /([0-9][0-9\s\.,]*?[\.,][0-9]{2})\s*([0-9][0-9\s\.,]*?[\.,][0-9]{2})\s*$/

    let buffer = ''
    for (let i = headerStart + 1; i < lines.length; i++) {
        const l = lines[i]
        // Skip any repeated header lines
        if (/\bIsplate\b|\bDebit\b|\bUplate\b|\bCredit\b/i.test(l)) {
            continue
        }
        
        // Skip balance and summary lines
        if (/Prethodno|Previous|Balance|Novo stanje|New Balance|Ukupno|Total|Stanje/i.test(l)) {
            continue
        }

        // Reset buffer when a pure index line is encountered (e.g., "1", "2", ...)
        if (/^\d{1,3}$/.test(l)) {
            buffer = ''
            continue
        }
        buffer = buffer.length ? `${buffer} ${l}` : l
        const match = buffer.match(numberPairRegex)
        if (match) {
            const debitRaw = match[1]
            const debit = normalizeLocalizedNumber(debitRaw)
            if (debit !== undefined) {
                return { raw: debitRaw, amount: debit }
            }
            // Reset buffer if parse failed, continue scanning next lines/rows
            buffer = ''
        }
    }

    // Fallback A: scan entire text for the first two-number pattern at a line end, skipping balance lines
    for (const l of lines) {
        // Skip balance and summary lines
        if (/Prethodno|Previous|Balance|Novo stanje|New Balance|Ukupno|Total|Stanje/i.test(l)) {
            continue
        }
        const m = l.match(numberPairRegex)
        if (m) {
            const debitRaw = m[1]
            const debit = normalizeLocalizedNumber(debitRaw)
            if (debit !== undefined) {
                return { raw: debitRaw, amount: debit }
            }
        }
    }

    // Fallback B: if header and first row are on the same physical line (e.g., "IsplateDebit1...13,800.000.00"),
    // search the entire normalized text starting from the first header keyword occurrence.
    const wholeText = lines.join('\n')
    const headerKeyword = /(Isplate|Debit)/i
    const idx = wholeText.search(headerKeyword)
    if (idx >= 0) {
        const after = wholeText.slice(idx)
        // Try strict (line-end) first
        const m1 = after.match(numberPairRegex)
        if (m1) {
            const debitRaw = m1[1]
            const debit = normalizeLocalizedNumber(debitRaw)
            if (debit !== undefined) return { raw: debitRaw, amount: debit }
        }
        // Then try anywhere in the subsequent text (no end anchor)
        const anywherePairRegex = /([0-9][0-9\s\.,]*?[\.,][0-9]{2})\s*([0-9][0-9\s\.,]*?[\.,][0-9]{2})/
        const m2 = after.match(anywherePairRegex)
        if (m2) {
            const debitRaw = m2[1]
            const debit = normalizeLocalizedNumber(debitRaw)
            if (debit !== undefined) return { raw: debitRaw, amount: debit }
        }
    }

    return undefined
}

// Extract the first number that appears after a specific transaction description
function extractPaymentByDescription(pdfText: string, searchDescription: string): { raw: string, amount: number } | undefined {
    if (!pdfText) return undefined

    // Find the search description in the text
    const idx = pdfText.indexOf(searchDescription)
    if (idx === -1) {
        console.log(`🔍 Description not found: "${searchDescription}"`)
        return undefined
    }

    // Get everything after the description
    const afterDesc = pdfText.substring(idx + searchDescription.length)
    console.log(`🔍 Found description. Text after it: "${afterDesc.substring(0, 100)}"`)

    // Extract monetary number: digits and commas, then first dot, then exactly 2 digits
    // Matches: "11,717.67" from "11,717.670.00"
    // Only the FIRST dot is treated as decimal separator
    const numberMatch = afterDesc.match(/([0-9,]+\.[0-9]{2})/)
    
    if (!numberMatch) {
        console.log(`🔍 No number found after description`)
        return undefined
    }

    const raw = numberMatch[1]
    console.log(`🔍 Extracted raw number: "${raw}"`)
    
    const amount = normalizeLocalizedNumber(raw)
    
    if (amount === undefined) {
        console.log(`🔍 Could not normalize number: "${raw}"`)
        return undefined
    }

    console.log(`🔍 Normalized amount: ${amount}`)
    return { raw, amount }
}

// Convert localized numeric strings (e.g., "1.234,56" or "1,234.56") to Number.
function normalizeLocalizedNumber(input: string): number | undefined {
    // Remove spaces and unicode spaces inside numbers, then keep digits, separators, and sign
    const withoutSpaces = input.replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000\s]/g, '')
    const s = withoutSpaces.replace(/[^0-9.,-]/g, '')
    if (!s) return undefined

    const lastComma = s.lastIndexOf(',')
    const lastDot = s.lastIndexOf('.')

    let normalized = s
    if (lastComma > -1 && lastDot > -1) {
        // Both separators present: the later one is decimal; the other is thousands
        if (lastComma > lastDot) {
            // comma is decimal
            normalized = s.replace(/[.]/g, '').replace(',', '.')
        } else {
            // dot is decimal
            normalized = s.replace(/[,]/g, '')
        }
    } else if (lastComma > -1) {
        // Only comma present: treat as decimal
        normalized = s.replace(/\./g, '').replace(',', '.')
    } else {
        // Only dot or neither: if only dots, remove thousands style (all but last)
        // Already fine for standard 1234.56; also handle 1.234.567 -> 1234567
        const parts = s.split('.')
        if (parts.length > 2) normalized = parts.join('')
    }

    const n = Number(normalized)
    return Number.isFinite(n) ? n : undefined
}

// Simple text extraction from pdf2json output
function buildTextFromPdf2Json(pdfData: { Pages: Array<{ Texts?: Array<{ R?: Array<{ T?: string }> }> }> }): string {
    if (!pdfData?.Pages || pdfData.Pages.length === 0) return ''

    let result = ''
    for (const page of pdfData.Pages) {
        if (!page?.Texts) {
            result += '\n'
            continue
        }
        
        for (const textBlock of page.Texts) {
            if (!textBlock?.R) continue
            
            for (const run of textBlock.R) {
                if (!run?.T) continue
                const text = decodeURIComponent(run.T)
                if (text) {
                    result += text
                }
            }
        }
        result += '\n'
    }
    
    return result.replace(/[\t\f\v]+/g, ' ').replace(/ +/g, ' ').trim()
}

type ParsedPdf = { text: string }

// PDF parsing function using pdf2json, returning linearized text
async function parsePdfContent(pdfBuffer: Buffer): Promise<ParsedPdf> {
    try {
        // Validate PDF header
        const pdfHeader = pdfBuffer.toString('ascii', 0, 8)
        if (!pdfHeader.startsWith('%PDF-')) {
            return { text: '' }
        }

        const PDFParser = await import('pdf2json')
        const pdfParser = new PDFParser.default()

        return new Promise((resolve, reject) => {
            pdfParser.on('pdfParser_dataError', (errData: unknown) => {
                reject(new Error(typeof errData === 'string' ? errData : 'PDF parsing error'))
            })

            pdfParser.on('pdfParser_dataReady', (pdfData: unknown) => {
                try {
                    if (!pdfData || typeof pdfData !== 'object' || !('Pages' in pdfData) || !Array.isArray((pdfData as { Pages: unknown[] }).Pages) || (pdfData as { Pages: unknown[] }).Pages.length === 0) {
                        resolve({ text: '' })
                        return
                    }
                    const extractedText = buildTextFromPdf2Json(pdfData as { Pages: Array<{ Texts?: Array<{ R?: Array<{ T?: string }> }> }> })
                    resolve({ text: extractedText })
                } catch (err) {
                    reject(err)
                }
            })

            pdfParser.parseBuffer(pdfBuffer)
        })
    } catch {
        return { text: '' }
    }
}


export async function GET(req: NextRequest) {
    const secret = req.headers.get(REQUIRED_HEADER)
    if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const q = 'label:bank-statements -label:processed has:attachment filename:pdf newer_than:2d'
    try {
        // Dynamic import to avoid Edge runtime issues
        const { getEnvGmailClient } = await import('@/app/lib/gmail')
        const client = getEnvGmailClient()
        const labels = await client.ensureLabels(['processed', 'processing-failed'])
        const messages = await client.searchMessages(q, 20)

        const items: Array<{
            messageId: string
            threadId?: string
            subject?: string
            from?: string
            date?: string
            pdfAttachments: { attachmentId: string, filename: string, mimeType: string, extractedText?: string }[]
        }> = []

        for (const m of messages) {
            const headers = m.payload?.headers ?? []
            const find = (name: string): string | undefined => {
                const v = headers.find(h => h.name?.toLowerCase() === name)?.value
                return v ?? undefined
            }
            const pdfAttachments = await client.listPdfAttachments(m)
            if (pdfAttachments.length === 0) continue
            
            const messageId = m.id!
            const subject = find('subject')
            const from = find('from')
            const date = find('date')
            
            console.log(`\n=== Processing Email ===`)
            console.log(`Message ID: ${messageId}`)
            console.log(`Subject: ${subject}`)
            console.log(`From: ${from}`)
            console.log(`Date: ${date}`)
            console.log(`PDF Attachments: ${pdfAttachments.length}`)
            
            // Process each PDF attachment (download and parse)
            const processedAttachments = []
            for (const attachment of pdfAttachments) {
                console.log(`\n--- Processing PDF: ${attachment.filename} ---`)
                try {
                    // Download the PDF attachment
                    const pdfBuffer = await client.downloadAttachment(messageId, attachment.attachmentId)
                    if (!pdfBuffer) {
                        console.log(`❌ Failed to download PDF: ${attachment.filename}`)
                        processedAttachments.push({ ...attachment })
                        continue
                    }
                    
                    console.log(`✅ Downloaded PDF: ${attachment.filename} (${pdfBuffer.length} bytes)`)
                    
                    // Parse PDF content
                    const parsed = await parsePdfContent(pdfBuffer)
                    const pdfText = parsed.text
                    console.log(`📄 PDF parsed successfully - ${pdfText.length} characters extracted`)
                    console.log(`📝 First 200 characters: ${pdfText.substring(0, 200)}...`)
                    console.log('===== FULL PARSED TEXT START =====')
                    console.log(pdfText)
                    console.log('===== FULL PARSED TEXT END =====')
                    
                    // Extract payment by searching for specific transaction description
                    const searchDescription = 'Prenos u korist 325934170327014471'
                    const payment = extractPaymentByDescription(pdfText, searchDescription)
                    
                    if (payment) {
                        console.log(`💰 Payment found for "${searchDescription}":`)
                        console.log(`   Amount: ${payment.raw} = ${payment.amount}`)
                    } else {
                        console.log(`⚠️  Transaction not found: "${searchDescription}"`)
                    }

                    // Include extracted text (snippet) and parsed payment info in response
                    processedAttachments.push({ 
                        ...attachment, 
                        extractedText: pdfText, // Return full parsed text for inspection
                        paymentRaw: payment?.raw,
                        paymentAmount: payment?.amount
                    })
                    
                } catch (error) {
                    console.log(`❌ Error processing PDF ${attachment.filename}:`, error)
                    processedAttachments.push({ ...attachment })
                }
            }
            
            items.push({
                messageId,
                threadId: m.threadId ?? undefined,
                subject,
                from,
                date,
                pdfAttachments: processedAttachments
            })
        }

        console.log(`\n=== Processing Summary ===`)
        console.log(`✅ Total emails processed: ${items.length}`)
        console.log(`📧 Total PDF attachments found: ${items.reduce((sum, item) => sum + item.pdfAttachments.length, 0)}`)
        console.log(`🏷️  Available labels:`, Object.keys(labels))

        return NextResponse.json({
            count: items.length,
            labelIds: labels,
            items
        })
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Internal error'
        return NextResponse.json({ error: errorMessage }, { status: 500 })
    }
}


