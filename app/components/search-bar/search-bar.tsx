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
            const response = await fetch("/api/locations")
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
    let paramNumAdults: string | null = null
    let paramChildren: string | null = null

    if (baseParams) {
        paramLocation = baseParams.location
        paramStartDate = baseParams.startDate
        paramNumAdults = baseParams.numAdults
        paramChildren = baseParams.children
    }
    else {
        paramLocation = params.get("location")
        paramStartDate = params.get("startDate")
        paramNumAdults = params.get("numAdults")
        paramChildren = params.get("children")
    }

    const [location, setLocation] = React.useState<string | null>(paramLocation)
    const [startDate, setStartDate] = React.useState<Dayjs | null>(null)
    const [numAdults, setNumAdults] = React.useState<number>(parseInt(paramNumAdults || "2"))
    const [children, setChildren] = React.useState<number[]>(paramChildren ? paramChildren.split(',').map(Number) : [])
    const [locations, setLocations] = React.useState<string[]>([])

    useEffect(() => {
        setStartDate(dayjs(paramStartDate || new Date()))
    }, [paramStartDate])

    const handleSubmit = (type: string): void => {

        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        if (startDate == null || startDate <= dayjs(yesterday) || location == null) {
            setAlert(true)
            return
        }
        setAlert(false)

        params.set("location", location)
        params.set("startDate", startDate.format('DD.MMMM.YYYY'))
        params.set("numAdults", String(numAdults))
        params.set("children", children.join(','))
        params.set("offer", type)

        setBaseParams(location, startDate.format('DD.MMMM.YYYY'), String(numAdults), children.join(','))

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
        <ThemeProvider theme={theme}>
            <div className="relative">
                <div className="relative flex-row sm:flex rounded-3xl bg-white z-50 shadow-md w-max sm:w-full">
                    <div className="sm:w-44 rounded-3xl hover:bg-stone-200 p-1">
                        <Location locations={locations} chosenLocation={new Variable(location, setLocation)} />
                    </div>
                    <div className="sm:w-48 rounded-3xl hover:bg-stone-200 p-1">
                        <StartDatePicker date={new Variable(startDate, setStartDate)} />
                    </div>
                    <div className="rounded-3xl hover:bg-stone-200 p-1">
                        <People numAdults={new Variable(numAdults, setNumAdults)} children={new Variable(children, setChildren)} />
                    </div>
                    <div className="p-1 transition-transform duration-100 ease-linear hover:scale-105 active:scale-100">
                        <button
                            onClick={() => handleSubmit("STANDARD")}
                            style={{ borderRadius: "25px" }}
                            className="h-12 sm:h-full w-full sm:w-14 text-white bg-primary hover:bg-pink-700"
                            type="submit">
                            <SearchIcon />
                        </button>
                    </div>
                </div>
                <div className="absolute w-[85%] sm:w-[50%] top-full md:top-0 md:-translate-y-full grid grid-cols-2 left-1/2 -translate-x-1/2 text-white font-semibold shadow-md text-sm tracking-wide">
                    <button className="hover:bg-pink-700 py-3 rounded-bl-3xl md:rounded-bl-none md:rounded-tl-3xl bg-pink-800 hover:scale-105 active:scale-100 transition-transform duration-100 ease-linear"
                        onClick={() => handleSubmit("FIRST_MINUTE")}>
                        First Minute
                    </button>
                    <button className="hover:bg-pink-700 py-3 rounded-br-3xl md:rounded-br-none md:rounded-tr-3xl bg-pink-800 hover:scale-105 active:scale-100 transition-transform duration-100 ease-linear"
                        onClick={() => handleSubmit("LAST_MINUTE")}>
                        Last Minute
                    </button>
                </div>
                {alert && <Alert
                    className="absolute top-full left-0 right-0 mt-1 z-50"
                    severity="warning"
                    color="error"
                    onClose={() => setAlert(false)}
                >
                    <b>Unesite lokaciju i datum u budućnosti!</b>
                </Alert>}
            </div>
        </ThemeProvider>
    );
}