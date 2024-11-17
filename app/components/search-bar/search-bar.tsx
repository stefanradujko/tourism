"use client"

import Link from "next/link";
import Location from "./location"
import StartDatePicker from "./start-date-picker"
import People from "./people"
import NumDays from "./num-days"
import { Button } from "@mui/material";
import React from "react";
import { CheckboxOptions, Variable } from "../utils"

const handleSubmit = () => {
    console.log("foo")
}

export default function SearchBar() {
    const [location, setLocation] = React.useState<string>("Greece")
    // const [startDate, setStartDate] = React.useState()
    const [numAdults, setNumAdults] = React.useState<number>(2)
    const [numChildren, setNumChildren] = React.useState<number>(0)
    const [five, setFive] = React.useState<boolean>(false)
    const [ten, setTen] = React.useState<boolean>(false)
    const [fifteen, setFifteen] = React.useState<boolean>(false)

    const numDaysOptions: CheckboxOptions[] = [
        {
            name: "5",
            isChecked: five,
            setChecked: setFive
        },
        {
            name: "10",
            isChecked: ten,
            setChecked: setTen
        },
        {
            name: "15",
            isChecked: fifteen,
            setChecked: setFifteen
        },
    ]
    const locations = [
        "Greece",
        "Egypt",
    ]
    return (
        <div className="flex">
            <Location locations={locations} chosenLocation={new Variable(location, setLocation)} />
            {/* <StartDatePicker /> */}
            <NumDays options={numDaysOptions} />
            <People adults={numAdults} setAdults={setNumAdults} children={numChildren} setChildren={setNumChildren} />
            <Button type="submit" onClick={() => console.log(location)}>
                <Link href="/search-results">Search</Link>
                <input type="submit" />
            </Button>
        </div>
    );
}