"use client"

import { Box, FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";


export default function Sorting() {
    const searchParams = useSearchParams()
    const pathname = usePathname()
    const { replace } = useRouter()
    const handleSort = (value: string) => {
        const params = new URLSearchParams(searchParams);
        params.set("sortBy", value)
        replace(`${pathname}?${params.toString()}`)
    }
    return (
        <Box>
            <FormControl fullWidth>
                <InputLabel id="foo">Sort</InputLabel>
                <Select labelId="foo" defaultValue={"podrazumevano"} onChange={(event) => handleSort(event.target.value as string)}>
                    <MenuItem value="podrazumevano">Podrazumevano</MenuItem>
                    <MenuItem value="cena">Cena</MenuItem>
                    <MenuItem value="broj zvezdica">Broj zvezdica</MenuItem>
                </Select>
            </FormControl>
        </Box>
    );
}