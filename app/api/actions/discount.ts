'use server'

import prisma from '@/app/lib/db'
import { Discount_Code } from '@prisma/client'
import dayjs from 'dayjs'

export async function validateDiscountCode(code: string): Promise<{ id: string, discount: number, error?: string }> {
    const discountCode: Discount_Code | null = await prisma.discount_Code.findFirst({ where: { code } })
    if (!discountCode) {
        return { id: '', discount: 0, error: 'Kod za popust nije validan.' }
    }
    if (discountCode.used) {
        return { id: '', discount: 0, error: 'Kod za popust je već iskorišćen.' }
    }
    if (dayjs(discountCode.expires_at).isBefore(dayjs())) {
        return { id: '', discount: 0, error: 'Kod za popust je istekao.' }
    }
    return { id: discountCode.id, discount: discountCode.discount }
}