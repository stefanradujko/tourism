"use client"

import Checkboxes from "./checkboxes";
import NumStars from "./num-stars";
import Price from "./price";
import { CheckboxOptions, Variable } from "../../lib/utils";
import { Button, Card, CardContent, Divider, Typography } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";

export default function Filters() {
    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()

    const paramFiveDays: string = params.get("fiveDays") || "true"
    const paramTenDays: string = params.get("tenDays") || "true"
    const paramOneBed: string = params.get("oneBed") || "true"
    const paramTwoBeds: string = params.get("twoBeds") || "true"
    const paramThreeBeds: string = params.get("threeBeds") || "true"
    const paramAppartment: string = params.get("appartment") || "true"
    const paramHotel: string = params.get("hotel") || "true"
    const paramOrganizedTransport: string = params.get("organizedTransport") || "true"
    const paramOwnTransport: string = params.get("ownTransport") || "true"
    const paramNumStars: string = params.get("stars") || "1"
    const paramPriceFrom: string = params.get("priceFrom") || "10"
    const paramPriceTo: string = params.get("priceTo") || "10000"

    const [fiveDays, setFiveDays] = React.useState<boolean>(paramFiveDays == "true")
    const [tenDays, setTenDays] = React.useState<boolean>(paramTenDays == "true")
    const numDaysOptions: CheckboxOptions[] = [
        {
            name: "5",
            isChecked: fiveDays,
            setChecked: setFiveDays
        },
        {
            name: "10",
            isChecked: tenDays,
            setChecked: setTenDays
        },
    ]

    const [oneBed, setOneBed] = React.useState<boolean>(paramOneBed == "true")
    const [twoBeds, setTwoBeds] = React.useState<boolean>(paramTwoBeds == "true")
    const [threeBeds, setThreeBeds] = React.useState<boolean>(paramThreeBeds == "true")
    const numBedsOptions: CheckboxOptions[] = [
        {
            name: "1",
            isChecked: oneBed,
            setChecked: setOneBed
        },
        {
            name: "2",
            isChecked: twoBeds,
            setChecked: setTwoBeds
        },
        {
            name: "3",
            isChecked: threeBeds,
            setChecked: setThreeBeds
        },
    ]

    const [appartment, setAppartment] = React.useState<boolean>(paramAppartment == "true")
    const [hotel, setHotel] = React.useState<boolean>(paramHotel == "true")
    const propertyTypeOptions: CheckboxOptions[] = [
        {
            name: "Apartman",
            isChecked: appartment,
            setChecked: setAppartment
        },
        {
            name: "Hotel",
            isChecked: hotel,
            setChecked: setHotel
        },
    ]

    const [organizedTransport, setOrganizedTransport] = React.useState<boolean>(paramOrganizedTransport == "true")
    const [ownTransport, setOwnTransport] = React.useState<boolean>(paramOwnTransport == "true")
    const transportationOptions: CheckboxOptions[] = [
        {
            name: "Organizovani prevoz",
            isChecked: organizedTransport,
            setChecked: setOrganizedTransport
        },
        {
            name: "Sopstveni prevoz",
            isChecked: ownTransport,
            setChecked: setOwnTransport
        },
    ]

    const [numStars, setNumStars] = React.useState<number>(parseInt(paramNumStars))

    const [price, setPrice] = React.useState<number[]>([parseInt(paramPriceFrom), parseInt(paramPriceTo)]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
        event.preventDefault()

        params.set("priceFrom", price[0].toString())
        params.set("priceTo", price[1].toString())

        params.set("fiveDays", String(fiveDays))
        params.set("tenDays", String(tenDays))

        params.set("appartment", String(appartment))
        params.set("hotel", String(hotel))

        params.set("oneBed", String(oneBed))
        params.set("twoBeds", String(twoBeds))
        params.set("threeBeds", String(threeBeds))

        params.set("organizedTransport", String(organizedTransport))
        params.set("ownTransport", String(ownTransport))

        params.set("stars", numStars.toString())

        replace(`${pathname}?${params.toString()}`)
    }

    return (
        <form onSubmit={(event) => { handleSubmit(event) }}>
            <Card sx={{ minWidth: "300px" }}>
                <Typography> Filteri</Typography>
                <CardContent>
                    <Price price={new Variable(price, setPrice)} />
                    <Divider />
                    <Checkboxes options={numDaysOptions} />
                    <Divider />
                    <Checkboxes options={propertyTypeOptions} />
                    <Divider />
                    <Checkboxes options={numBedsOptions} />
                    <Divider />
                    <Checkboxes options={transportationOptions} />
                    <Divider />
                    <NumStars numStars={new Variable(numStars, setNumStars)} />
                </CardContent>
                <Button type="submit" >
                    submit
                </Button>
            </Card>
        </form>
    );
}