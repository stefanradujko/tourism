"use client"

import NumStars from "./num-stars";
import NumBeds from "./num-beds";
import Price from "./price";
import PropertyType from "./property-type";
import { CheckboxOptions, Variable } from "../utils";
import { Button, Card, CardContent, Divider, Typography } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";

export default function Filters() {
    const [oneBed, setOneBed] = React.useState<boolean>(true)
    const [twoBeds, setTwoBeds] = React.useState<boolean>(true)
    const [threeBeds, setThreeBeds] = React.useState<boolean>(true)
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

    const [appartment, setAppartment] = React.useState<boolean>(true)
    const [hotel, setHotel] = React.useState<boolean>(true)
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

    const [numStars, setNumStars] = React.useState<number>(1)

    const [price, setPrice] = React.useState<number[]>([10, 10000]);

    const searchParams = useSearchParams()
    const pathname = usePathname()
    const { replace } = useRouter()

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
        const params = new URLSearchParams(searchParams);

        params.set("priceFrom", price[0].toString())
        params.set("priceTo", price[1].toString())

        params.set("appartmant", String(appartment))
        params.set("hotel", String(hotel))

        params.set("oneBed", String(oneBed))
        params.set("twoBed", String(twoBeds))
        params.set("threeBed", String(threeBeds))

        params.set("stars", numStars.toString())

        replace(`${pathname}?${params.toString()}`)
        event.preventDefault()
    }

    return (
        <form onSubmit={(event) => { handleSubmit(event) }}>
            <Card sx={{ minWidth: "300px" }}>
                <Typography> Filteri</Typography>
                <CardContent>
                    <Price price={new Variable<number[]>(price, setPrice)} />
                    <Divider />
                    <PropertyType options={propertyTypeOptions} />
                    <Divider />
                    <NumBeds options={numBedsOptions} />
                    <Divider />
                    <NumStars numStars={new Variable<number>(numStars, setNumStars)} />
                </CardContent>
                <Button type="submit" >
                    submit
                </Button>
            </Card>
        </form>
    );
}