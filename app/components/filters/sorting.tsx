"use client"

import { createTheme, FormControl, MenuItem, Select, ThemeProvider } from "@mui/material";
import { purple } from "@mui/material/colors";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PaymentIcon from '@mui/icons-material/Payment';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import { SelectOptions } from "@/app/lib/utils";

export default function Sorting() {
    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()

    const handleSort = (value: string): void => {
        params.set("sortBy", value)
        replace(`${pathname}?${params.toString()}`)
    }

    const theme = createTheme({
        palette: {
            primary: {
                main: purple[500],
                dark: purple[400]
            },
        },
    })

    const sortingOptions: SelectOptions[] = [
        {
            value: "date",
            label: "Datumu",
            icon: <EventAvailableIcon />
        },
        {
            value: "price",
            label: "Ceni",
            icon: <PaymentIcon />
        },
        {
            value: "numStars",
            label: "Broju zvezdica",
            icon: <StarHalfIcon />
        },
    ]

    return (
        <ThemeProvider theme={theme}>
            <FormControl fullWidth>
                <Select
                    sx={{
                        '& .MuiSelect-select': {
                            paddingTop: '20px',
                            paddingBottom: '15px'
                        },
                        '.MuiSelect-outlined': {
                            border: '1px solid',
                            borderColor: 'rgb(68, 64, 60)'
                        },
                    }}
                    disableUnderline
                    variant="standard"
                    className="bg-white"
                    labelId="sortLabel"
                    defaultValue={"date"}
                    onChange={(event) => handleSort(event.target.value as string)}
                >
                    {sortingOptions.map((option: SelectOptions) => {
                        return <MenuItem key={option.value} value={option.value}>
                            <div className="grid grid-cols-[50px_1fr]">
                                <div className="justify-self-center">
                                    {option.icon}
                                </div>
                                <div className="justify-self-start">
                                    {option.label}
                                </div>
                            </div>
                        </MenuItem>
                    })}
                </Select>
            </FormControl>
        </ThemeProvider>
    );
}