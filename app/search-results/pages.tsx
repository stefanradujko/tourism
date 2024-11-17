"use client"

import { Pagination } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Pages({
    totalPages
}: {
    totalPages: number
}) {
    const searchParams = useSearchParams()
    const pathname = usePathname()
    const { replace } = useRouter()

    const handlePaging = (page: number) => {
        const params = new URLSearchParams(searchParams);
        params.set("page", page.toString())
        replace(`${pathname}?${params.toString()}`)
    }
    return (
        <Pagination count={totalPages} onChange={(_event, page: number) => { handlePaging(page) }} />
    );
}