import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const REQUIRED_HEADER = 'x-cron-secret'

// Try to extract a numeric value from the column named "Isplate" in a simple
// one-row table. We assume columns are separated by 2+ spaces once text is
// linearized. If found, returns both the raw string and a normalized number.
function extractIsplateAmount(pdfText: string): { raw: string, amount: number } | undefined {
    if (!pdfText) return undefined

    // Normalize lines and unicode spaces (NBSP, thin space, etc.)
    const normalizeSpaces = (s: string) => s.replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
    const lines = normalizeSpaces(pdfText.replace(/\r/g, ''))
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0)
    if (lines.length === 0) return undefined

    // Find header block: lines that contain either Isplate/Debit and/or Uplate/Credit
    let headerStart = -1
    for (let i = 0; i < lines.length; i++) {
        const l = lines[i]
        if (/\bIsplate\b|\bDebit\b/i.test(l) || /\bUplate\b|\bCredit\b/i.test(l)) {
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

    // Fallback A: scan entire text for the first two-number pattern at a line end
    for (const l of lines) {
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

// Assemble readable text from pdf2json output by grouping glyphs into words/lines
function buildTextFromPdf2Json(pdfData: any): string {
    if (!pdfData?.Pages || pdfData.Pages.length === 0) return ''

    // Tunable thresholds (pdf2json coords are roughly in PDF units)
    const yLineThreshold = 1.5
    // Fallback minimal gap to consider a space if width info is unavailable
    const minSpaceGap = 0.6
    // Threshold to detect line wrap when x jumps back to the left
    const wrapBackThreshold = 1.2

    let result = ''
    for (const page of pdfData.Pages) {
        if (!page?.Texts) {
            result += '\n'
            continue
        }
        let currentLineY: number | null = null
        let prevX: number | null = null
        let prevEndX: number | null = null
        let prevEndedWithAlpha: boolean = false
        for (const t of page.Texts) {
            if (!t?.R) continue
            const x = typeof t.x === 'number' ? t.x : 0
            const y = typeof t.y === 'number' ? t.y : 0
            const w = typeof t.w === 'number' ? t.w : undefined

            // New line detection
            if (currentLineY === null || Math.abs(y - currentLineY) > yLineThreshold) {
                // Start a new line
                if (result.length > 0 && !result.endsWith('\n')) result += '\n'
                currentLineY = y
                prevX = null
                prevEndX = null
                prevEndedWithAlpha = false
            } else {
                // Detect soft line wrap: same visual line height but x jumps back to the left
                if (prevX !== null && x < prevX - wrapBackThreshold) {
                    if (!result.endsWith('\n')) result += '\n'
                    prevX = null
                    prevEndX = null
                    prevEndedWithAlpha = false
                }
            }

            // Stitch runs inside this text block
            for (const run of t.R) {
                if (!run?.T) continue
                const text = decodeURIComponent(run.T)
                if (!text) continue

                // Compute gap from the end of the previous glyph/block when possible
                if (prevX !== null) {
                    const referenceEnd = prevEndX ?? prevX
                    const gap = x - referenceEnd
                    // Dynamic threshold: if width is available, use a fraction of it; otherwise fallback
                    const dynamicThreshold = Math.max(minSpaceGap, (w ?? 0) * 0.15)

                    // Add space if gap exceeds dynamic threshold and we're joining alphanumerics
                    if (gap > dynamicThreshold && !result.endsWith(' ') && !result.endsWith('\n')) {
                        const startsWithAlpha = /[A-Za-z0-9]/.test(text.charAt(0))
                        if (prevEndedWithAlpha || startsWithAlpha) {
                            result += ' '
                        }
                    }
                }

                result += text
                // Track end X using width if present, else fall back to current x
                prevX = x
                prevEndX = typeof w === 'number' ? x + w : x
                const lastChar = text.charAt(text.length - 1)
                prevEndedWithAlpha = /[A-Za-z0-9]/.test(lastChar)
            }
        }
        if (!result.endsWith('\n')) result += '\n'
    }
    return result.replace(/[\t\f\v]+/g, ' ').replace(/ +/g, ' ').trim()
}

type ParsedPdf = { text: string, isplate?: { raw: string, amount: number } }

// PDF parsing function using pdf2json, returning both linearized text and Isplate via x-coordinate column mapping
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
            pdfParser.on('pdfParser_dataError', (errData: any) => {
                reject(new Error(typeof errData === 'string' ? errData : 'PDF parsing error'))
            })

            pdfParser.on('pdfParser_dataReady', (pdfData: any) => {
                try {
                    if (!pdfData?.Pages || pdfData.Pages.length === 0) {
                        resolve({ text: '' })
                        return
                    }
                    const extractedText = buildTextFromPdf2Json(pdfData)
                    const isplate = extractIsplateByCoordinates(pdfData)
                    resolve({ text: extractedText, isplate: isplate ?? undefined })
                } catch (err) {
                    reject(err)
                }
            })

            pdfParser.parseBuffer(pdfBuffer)
        })
    } catch (error) {
        return { text: '' }
    }
}

// Map columns using header token x-positions and read Debit (Isplate) amounts on subsequent lines
function extractIsplateByCoordinates(pdfData: any): { raw: string, amount: number } | null {
    const yLineThreshold = 1.5

    type Token = { x: number, y: number, w?: number, text: string }
    const pages: Token[][] = []

    for (const page of pdfData.Pages) {
        const tokens: Token[] = []
        for (const t of page.Texts ?? []) {
            const x = typeof t.x === 'number' ? t.x : 0
            const y = typeof t.y === 'number' ? t.y : 0
            const w = typeof t.w === 'number' ? t.w : undefined
            for (const run of t.R ?? []) {
                if (run?.T) {
                    const text = decodeURIComponent(run.T).trim()
                    if (text) tokens.push({ x, y, w, text })
                }
            }
        }
        pages.push(tokens)
    }

    // Build lines per page
    type Line = { y: number, tokens: Token[] }
    const pageLines: Line[][] = pages.map(tokens => {
        const lines: Line[] = []
        for (const tk of tokens.sort((a, b) => a.y - b.y || a.x - b.x)) {
            const last = lines[lines.length - 1]
            if (!last || Math.abs(tk.y - last.y) > yLineThreshold) {
                lines.push({ y: tk.y, tokens: [tk] })
            } else {
                last.tokens.push(tk)
            }
        }
        // sort tokens within line by x
        for (const l of lines) l.tokens.sort((a, b) => a.x - b.x)
        return lines
    })

    // Header detection and column positions using token center x
    const headerRegexDebit = /(Isplate|Debit)/i
    const headerRegexCredit = /(Uplate|Credit)/i

    let debitColX: number | null = null
    let creditColX: number | null = null
    let headerPageIdx = -1
    let headerLineIdx = -1

    outer: for (let p = 0; p < pageLines.length; p++) {
        const lines = pageLines[p]
        for (let li = 0; li < lines.length; li++) {
            const line = lines[li]
            const text = line.tokens.map(t => t.text).join(' ')
            if (headerRegexDebit.test(text) || headerRegexCredit.test(text)) {
                // look at this and next one or two lines to aggregate bilingual headers
                const headerWindow = [line, lines[li + 1], lines[li + 2]].filter(Boolean) as Line[]
                const debitXs: number[] = []
                const creditXs: number[] = []
                for (const hl of headerWindow) {
                    for (const tk of hl.tokens) {
                        const centerX = tk.x + (typeof tk.w === 'number' ? tk.w / 2 : 0)
                        if (headerRegexDebit.test(tk.text)) debitXs.push(centerX)
                        if (headerRegexCredit.test(tk.text)) creditXs.push(centerX)
                    }
                }
                if (debitXs.length > 0 || creditXs.length > 0) {
                    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
                    debitColX = debitXs.length ? avg(debitXs) : null
                    creditColX = creditXs.length ? avg(creditXs) : null
                    headerPageIdx = p
                    headerLineIdx = li
                    break outer
                }
            }
        }
    }

    if (headerPageIdx === -1 || (debitColX === null && creditColX === null)) return null

    // Scan subsequent lines for values in debit/credit columns
    const lines = pageLines[headerPageIdx]
    const numberLike = /[0-9][0-9\s\.,]*/
    const windowDx = 12 // wider column capture window in x units

    const collectColumnText = (line: Line, colX: number | null): string | null => {
        if (colX === null) return null
        const within = line.tokens.filter(tk => {
            const centerX = tk.x + (typeof tk.w === 'number' ? tk.w / 2 : 0)
            return Math.abs(centerX - colX) <= windowDx
        })
        if (within.length === 0) return null
        // Merge adjacent tokens and collapse spaces
        return within.map(t => t.text).join(' ').replace(/\s+/g, ' ').trim()
    }

    for (let li = headerLineIdx + 1; li < lines.length; li++) {
        const line = lines[li]
        // Skip pure index rows like "1", "2"
        const joined = line.tokens.map(t => t.text).join(' ').trim()
        if (/^\d{1,3}$/.test(joined)) continue

        const debitRaw = collectColumnText(line, debitColX)
        const creditRaw = collectColumnText(line, creditColX)

        if (debitRaw && numberLike.test(debitRaw)) {
            const amount = normalizeLocalizedNumber(debitRaw)
            if (amount !== undefined) return { raw: debitRaw, amount }
        }

        // If line wraps, peek the next two lines for numbers in the same columns
        for (let look = 1; look <= 2; look++) {
            const next = lines[li + look]
            if (!next) break
            const debitRaw2 = collectColumnText(next, debitColX)
            if (debitRaw2 && numberLike.test(debitRaw2)) {
                const amount2 = normalizeLocalizedNumber(debitRaw2)
                if (amount2 !== undefined) return { raw: debitRaw2, amount: amount2 }
            }
        }
    }

    return null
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
                    
                    // Attempt to extract the Isplate column value (single-row table assumption)
                    const isplate = parsed.isplate ?? extractIsplateAmount(pdfText)
                    if (isplate) {
                        console.log(`💰 Isplate detected: raw='${isplate.raw}', amount=${isplate.amount}`)
                    } else {
                        console.log('ℹ️  Isplate column not found or value not parsable')
                    }

                    // Include extracted text (snippet) and parsed Isplate info in response
                    processedAttachments.push({ 
                        ...attachment, 
                        extractedText: pdfText, // Return full parsed text for inspection
                        isplateRaw: isplate?.raw,
                        isplateAmount: isplate?.amount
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
    } catch (error: any) {
        return NextResponse.json({ error: error?.message ?? 'Internal error' }, { status: 500 })
    }
}


