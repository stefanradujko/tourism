'use client'

import { Pagination } from '@mui/material'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export default function Paging({
    totalPages,
}: {
    totalPages: number,
}) {
    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()

    const handlePaging = (page: number): void => {
        params.set('page', page.toString())
        replace(`${pathname}?${params.toString()}`)
    }

    return (
        <Pagination count={totalPages} onChange={(_event, page: number) => handlePaging(page)} />
    )
}