"use client"

import { createTheme, FormControl, InputLabel, MenuItem, Select, ThemeProvider } from "@mui/material";
import { purple } from "@mui/material/colors";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PaymentIcon from '@mui/icons-material/Payment';
import StarHalfIcon from '@mui/icons-material/StarHalf';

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
    return (
        <ThemeProvider theme={theme}>
            <FormControl fullWidth>
                <InputLabel
                    id="sortLabel"
                    sx={{
                        fontWeight: 'bold',
                        color: 'purple',
                        marginTop: '7px'
                    }}
                >
                    Poređaj po
                </InputLabel>
                <Select
                    sx={{
                        '& .MuiSelect-select': {
                            paddingTop: '20px',
                            textAlign: 'center'
                        },
                        '.MuiSelect-outlined': {
                            border: '1px solid',
                            borderColor: 'rgb(68, 64, 60)'
                        }
                    }}
                    className="bg-white min-w-40 shadow-md"
                    labelId="sortLabel"
                    defaultValue={"date"}
                    onChange={(event) => handleSort(event.target.value as string)}
                >
                    <MenuItem value="date">
                        <div className="grid grid-cols-[33px_1fr]">
                            <div className="justify-self-center">
                                <EventAvailableIcon />
                            </div>
                            <div className="justify-self-start">
                                Datumu
                            </div>
                        </div>
                    </MenuItem>
                    <MenuItem value="price">
                        <div className="grid grid-cols-[33px_1fr]">
                            <div className="justify-self-center">
                                <PaymentIcon />
                            </div>
                            <div className="justify-self-start">
                                Ceni
                            </div>
                        </div>
                    </MenuItem>
                    <MenuItem value="numStars">
                        <div className="grid grid-cols-[33px_1fr]">
                            <div className="justify-self-center">
                                <StarHalfIcon />
                            </div>
                            <div className="justify-self-start">
                                Zvezdicama
                            </div>
                        </div>
                    </MenuItem>
                </Select>
            </FormControl>
        </ThemeProvider>
    );
}