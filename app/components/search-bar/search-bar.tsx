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
import { baseParams, setBaseParams } from "@/app/lib/base-params"

export default function SearchBar() {
    useEffect(() => {
        const fetchLocations = async () => {
            const response = await fetch("http://localhost:3000/api/locations")
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            setLocations(await response.json())
        }
        fetchLocations()
    }, [])
    const [alert, setAlert] = React.useState<boolean>(false)

    const params = new URLSearchParams(useSearchParams());
    const router = useRouter()

    let paramLocation: string | null = null
    let paramStartDate: string | null = null
    let paramNumPeople: string | null = null

    if (baseParams) {
        paramLocation = baseParams.location
        paramStartDate = baseParams.startDate
        paramNumPeople = baseParams.numPeople
    }
    else {
        paramLocation = params.get("location")
        paramStartDate = params.get("startDate")
        paramNumPeople = params.get("numPeople")
    }

    const [location, setLocation] = React.useState<string | null>(paramLocation)
    const [startDate, setStartDate] = React.useState<Dayjs | null>(null)
    const [numPeople, setNumPeople] = React.useState<number>(parseInt(paramNumPeople || "2"))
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

        setBaseParams(location, startDate.format('DD.MMMM.YYYY'), String(numPeople))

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
            <ThemeProvider theme={theme}>
                <div className="flex-row sm:flex rounded-3xl bg-white z-50 shadow-md w-max sm:w-full">
                    <div className="sm:w-44 rounded-3xl hover:bg-stone-200 p-1">
                        <Location locations={locations} chosenLocation={new Variable(location, setLocation)} />
                    </div>
                    <div className="sm:w-48 rounded-3xl hover:bg-stone-200 p-1">
                        <StartDatePicker date={new Variable(startDate, setStartDate)} />
                    </div>
                    <div className="rounded-3xl hover:bg-stone-200 p-1">
                        <People numPeople={new Variable(numPeople, setNumPeople)} />
                    </div>
                    <div className="p-1 transition-transform duration-100 ease-linear hover:scale-105 active:scale-95">
                        <Button
                            sx={{ borderRadius: '25px', boxShadow: 'none', '&:hover': { boxShadow: 'none' } }}
                            className="h-12 sm:h-full w-full sm:w-14"
                            disableTouchRipple
                            variant="contained"
                            type="submit">
                            <SearchIcon />
                        </Button>
                    </div>
                </div>
            </ThemeProvider>
            {alert && <Alert
                severity="warning"
                color="error"
                onClose={() => setAlert(false)}
            >
                <b>Unesite lokaciju i datum u budućnosti!</b>
            </Alert>}
        </form >
    );
}