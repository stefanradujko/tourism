"use client"

import Location from "./location"
import People from "./people"
import StartDatePicker from "./start-date-picker"
import { Variable } from "../../lib/utils"
import { Alert, Button, createTheme, ThemeProvider } from "@mui/material";
import { useRouter, useSearchParams } from "next/navigation";
import dayjs, { Dayjs } from "dayjs";
import React, { useEffect } from "react";
import SearchIcon from '@mui/icons-material/Search';
import { pink } from "@mui/material/colors"
import next from "next"

export default function SearchBar() {
    useEffect(() => {
        const fetchLocations = async () => {
            const response = await fetch("http://localhost:3000/api/locations")
            setLocations(await response.json())
        }
        fetchLocations()
    }, [])
    const [alert, setAlert] = React.useState<boolean>(false)

    const params = new URLSearchParams(useSearchParams());
    const router = useRouter()

    const paramLocation: string | null = params.get("location")
    const paramStartDate: string | null = params.get("startDate")
    const paramNumPeople: string = params.get("numPeople") || '2'

    const [location, setLocation] = React.useState<string | null>(paramLocation)
    const [startDate, setStartDate] = React.useState<Dayjs | null>(null)
    const [numPeople, setNumPeople] = React.useState<number>(parseInt(paramNumPeople))
    const [locations, setLocations] = React.useState<string[]>([])

    useEffect(() => {
        setStartDate(dayjs(paramStartDate || new Date()))
    }, [paramStartDate])


    const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
        event.preventDefault()

        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        if (startDate == null || startDate <= dayjs(yesterday) || location == null) {
            setAlert(true)
            return
        }
        setAlert(false)

        params.set("location", location)
        params.set("startDate", startDate.format('DD.MMMM.YYYY'))
        params.set("numPeople", String(numPeople))

        router.push(`/pages/search-results?${params.toString()}`)
    }

    const theme = createTheme({
        palette: {
            primary: {
                main: pink[800],
                dark: pink[700]
            },
        },
        typography: {
            caption: {
                fontSize: 20,
            },
            fontFamily: [
            ].join(','),
        },
    })

    return (
        <form onSubmit={(event) => { handleSubmit(event) }}>
            <div className="flex rounded-2xl p-1 bg-secondary z-50 gap-1">
                <ThemeProvider theme={theme}>
                    <div className="shadow rounded rounded-l-xl bg-white hover:bg-stone-100">
                        <Location locations={locations} chosenLocation={new Variable(location, setLocation)} />
                    </div>
                    <div className="shadow rounded bg-white hover:bg-stone-100">
                        <StartDatePicker date={new Variable(startDate, setStartDate)} />
                    </div>
                    <div className="shadow rounded bg-white hover:bg-stone-100">
                        <People numPeople={new Variable(numPeople, setNumPeople)} />
                    </div>
                    <div>
                        <Button
                            sx={{ height: "100%", borderTopLeftRadius: 5, borderBottomLeftRadius: 5, borderTopRightRadius: 14, borderBottomRightRadius: 14 }}
                            className="hover:text-secondary"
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