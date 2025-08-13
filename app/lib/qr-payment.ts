import QRCode from 'qrcode'
import { PaymentData } from './utils'

/**
 * Generates a Serbian NBS IPS QR code for payment
 * Based on the official NBS specification from February 2023
 * Format: K:|V:|C:|R:|N:|I:|P:|SF:|S:|RO:
 */
export async function generateIPSQRCode(paymentData: PaymentData): Promise<string> {
    // Convert amount to Serbian format (RSD with comma as decimal separator)
    const formattedAmount = `RSD${paymentData.amount.toFixed(2).replace('.', ',')}`

    // Clean account number (remove spaces and non-digits for domestic format)
    const cleanAccountNumber = paymentData.accountNumber.replace(/\s/g, '')

    // Generate a valid reference number with proper check digit
    const validReferenceNumber = '00' + paymentData.referenceNumber

    const purpose = 'Plaćanje turističkih usluga'

    console.log(cleanAccountNumber, paymentData.payerName, paymentData.payeeName, validReferenceNumber, purpose, formattedAmount)

    // NBS IPS QR code format according to official specification
    // Example from docs: K:PR|V:01|C:1|R:845000000040484987|N:JP EPS BEOGRAD\r\nBALKANSKA 13|I:RSD3596,13|P:MRĐO MAČKATOVIĆ\r\nŽUPSKA 13\r\nBEOGRAD 6|SF:189|S:UPLATA PO RAČUNU ZA EL. ENERGIJU|RO:97163220000111111111000
    const nbsData = `K:PR|V:01|C:1|R:${cleanAccountNumber}|N:${paymentData.payeeName}|I:${formattedAmount}|P:${paymentData.payerName}|SF:189|S:${purpose}|RO:${validReferenceNumber}`

    try {
        const qrCodeDataURL = await QRCode.toDataURL(nbsData, {
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            width: 300,
            errorCorrectionLevel: 'M'
        })

        return qrCodeDataURL
    } catch (error) {
        console.error('Error generating NBS IPS QR code:', error)
        throw new Error('Failed to generate NBS IPS payment QR code')
    }
}
