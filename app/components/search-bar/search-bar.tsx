"use client"

import Location from "./location"
import People from "./people"
import StartDatePicker from "./start-date-picker"
import { Variable } from "../utils"
import { Button } from "@mui/material";
import { useRouter, useSearchParams } from "next/navigation";
import dayjs, { Dayjs } from "dayjs";
import React from "react";

export default function SearchBar() {
    const params = new URLSearchParams(useSearchParams());
    const router = useRouter()

    const paramLocation: string = params.get("location") || "Greece"
    const paramStartDate: string | null = params.get("date")
    const paramNumAdults: string = params.get("adults") || '2'
    const paramNumChildren: string = params.get("children") || '0'

    const [location, setLocation] = React.useState<string>(paramLocation)
    const [startDate, setStartDate] = React.useState<Dayjs | null>(dayjs(paramStartDate))
    const [numAdults, setNumAdults] = React.useState<number>(parseInt(paramNumAdults))
    const [numChildren, setNumChildren] = React.useState<number>(parseInt(paramNumChildren))
    const locations = [
        "Greece",
        "Egypt",
    ]

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
        event.preventDefault()

        let yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        if (startDate == null || startDate.toDate() <= yesterday) {
            return
        }

        params.set("location", location)
        params.set("date", startDate.format('DD.MMMM.YYYY'))
        params.set("adults", String(numAdults))
        params.set("children", String(numChildren))

        router.push(`/search-results?${params.toString()}`)
    }

    return (
        <form onSubmit={(event) => { handleSubmit(event) }}>
            <div className="flex">
                <Location locations={locations} chosenLocation={new Variable(location, setLocation)} />
                <StartDatePicker date={new Variable(startDate, setStartDate)} />
                <People adults={new Variable(numAdults, setNumAdults)} children={new Variable(numChildren, setNumChildren)} />
                <Button type="submit">
                    <input type="submit" />
                </Button>
            </div>
        </form >
    );
}