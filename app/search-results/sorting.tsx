"use client"

import { Box, FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Sorting() {
    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()

    const handleSort = (value: string): void => {
        params.set("sortBy", value)
        replace(`${pathname}?${params.toString()}`)
    }

    return (
        <Box>
            <FormControl fullWidth>
                <InputLabel id="sortLabel">Sort</InputLabel>
                <Select labelId="sortLabel" defaultValue={"datum"} onChange={(event) => handleSort(event.target.value as string)}>
                    <MenuItem value="datum">Datum</MenuItem>
                    <MenuItem value="cena">Cena</MenuItem>
                    <MenuItem value="broj zvezdica">Broj zvezdica</MenuItem>
                </Select>
            </FormControl>
        </Box>
    );
}