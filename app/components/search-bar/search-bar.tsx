"use client"

import Location from "./location"
import People from "./people"
import StartDatePicker from "./start-date-picker"
import { Variable } from "../../lib/utils"
import { Alert, Button, createTheme, Snackbar, ThemeProvider } from "@mui/material";
import { useRouter, useSearchParams } from "next/navigation";
import dayjs, { Dayjs } from "dayjs";
import React from "react";
import { purple } from "@mui/material/colors"
import SearchIcon from '@mui/icons-material/Search';

export default function SearchBar() {
    const [alert, setAlert] = React.useState<boolean>(false)

    const params = new URLSearchParams(useSearchParams());
    const router = useRouter()

    const paramLocation: string | null = params.get("location")
    const paramStartDate: string | null = params.get("startDate") || new Date().toString()
    const paramNumPeople: string = params.get("numPeople") || '2'

    const [location, setLocation] = React.useState<string | null>(paramLocation)
    const [startDate, setStartDate] = React.useState<Dayjs | null>(dayjs(paramStartDate))
    const [numPeople, setNumPeople] = React.useState<number>(parseInt(paramNumPeople))
    const locations = [
        "Greece",
        "Egypt",
    ]

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
        event.preventDefault()

        let yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        if (startDate == null || startDate <= dayjs(yesterday) || location == null) {
            setAlert(true)
            return
        }
        setAlert(false)

        params.set("location", location)
        params.set("startDate", startDate.format('DD.MMMM.YYYY'))
        params.set("numPeople", String(numPeople))

        router.push(`/search-results?${params.toString()}`)
    }

    const theme = createTheme({
        palette: {
            primary: {
                main: purple[500],
                dark: purple[400]
            },
        },
        typography: {
            caption: {
                fontSize: 20,
            },
            fontFamily: [
            ].join(','),
        },
        components: {
            MuiOutlinedInput: {
                styleOverrides: {
                    root: {
                        '.MuiOutlinedInput-notchedOutline': {
                            border: 0
                        },
                    },
                }
            },
        }
    })
    return (
        <form onSubmit={(event) => { handleSubmit(event) }}>
            <div className="flex shadow-md rounded-2xl p-1 bg-stone-800 z-50">
                <ThemeProvider theme={theme}>
                    <div className="shadow rounded rounded-l-xl bg-white hover:bg-stone-100">
                        <Location locations={locations} chosenLocation={new Variable(location, setLocation)} />
                    </div>
                    <div className="shadow rounded bg-white hover:bg-stone-100 ml-1 ">
                        <StartDatePicker date={new Variable(startDate, setStartDate)} />
                    </div>
                    <div className="shadow rounded bg-white hover:bg-stone-100 ml-1">
                        <People numPeople={new Variable(numPeople, setNumPeople)} />
                    </div>
                    <div className="ml-1">
                        <Button
                            sx={{ height: "100%", borderTopLeftRadius: 5, borderBottomLeftRadius: 5, borderTopRightRadius: 14, borderBottomRightRadius: 14 }}
                            variant="contained"
                            type="submit">
                            <SearchIcon />
                        </Button>
                    </div>
                </ThemeProvider>
            </div>
            {alert && <Alert
                severity="warning"
                color="error"
                onClose={() => setAlert(false)}
            >
                <b>Niste uneli sve podatke!</b>
            </Alert>}
        </form >
    );
}