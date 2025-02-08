"use client"

import Checkboxes from "./checkboxes";
import NumStars from "./num-stars";
import Price from "./price";
import { CheckboxOptions, Variable } from "../../lib/utils";
import { Button, Card, CardContent, createTheme, Divider, ThemeProvider } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { pink } from "@mui/material/colors";
import ApartmentIcon from '@mui/icons-material/Apartment';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';
import DateRangeIcon from '@mui/icons-material/DateRange';
import FilterListIcon from '@mui/icons-material/FilterList';
import TuneIcon from '@mui/icons-material/Tune';
import Sorting from "./sorting";

export default function Filters() {
    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()

    const paramFiveDays: string = params.get("fiveDays") || "true"
    const paramTenDays: string = params.get("tenDays") || "true"
    // const paramOneBed: string = params.get("oneBed") || "true"
    // const paramTwoBeds: string = params.get("twoBeds") || "true"
    // const paramThreeBeds: string = params.get("threeBeds") || "true"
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
            name: "5 dana",
            isChecked: fiveDays,
            setChecked: setFiveDays,
            icon: <DateRangeIcon />
        },
        {
            name: "10 dana",
            isChecked: tenDays,
            setChecked: setTenDays,
            icon: <CalendarMonthIcon />
        },
    ]

    // const [oneBed, setOneBed] = React.useState<boolean>(paramOneBed == "true")
    // const [twoBeds, setTwoBeds] = React.useState<boolean>(paramTwoBeds == "true")
    // const [threeBeds, setThreeBeds] = React.useState<boolean>(paramThreeBeds == "true")
    // const numBedsOptions: CheckboxOptions[] = [
    //     {
    //         name: "1",
    //         isChecked: oneBed,
    //         setChecked: setOneBed
    //     },
    //     {
    //         name: "2",
    //         isChecked: twoBeds,
    //         setChecked: setTwoBeds
    //     },
    //     {
    //         name: "3",
    //         isChecked: threeBeds,
    //         setChecked: setThreeBeds
    //     },
    // ]

    const [appartment, setAppartment] = React.useState<boolean>(paramAppartment == "true")
    const [hotel, setHotel] = React.useState<boolean>(paramHotel == "true")
    const propertyTypeOptions: CheckboxOptions[] = [
        {
            name: "Apartman",
            isChecked: appartment,
            setChecked: setAppartment,
            icon: <HolidayVillageIcon />
        },
        {
            name: "Hotel",
            isChecked: hotel,
            setChecked: setHotel,
            icon: <ApartmentIcon />
        },
    ]

    const [organizedTransport, setOrganizedTransport] = React.useState<boolean>(paramOrganizedTransport == "true")
    const [ownTransport, setOwnTransport] = React.useState<boolean>(paramOwnTransport == "true")
    const transportationOptions: CheckboxOptions[] = [
        {
            name: "Organizovan",
            isChecked: organizedTransport,
            setChecked: setOrganizedTransport,
            icon: <DirectionsBusIcon />
        },
        {
            name: "Sopstven",
            isChecked: ownTransport,
            setChecked: setOwnTransport,
            icon: <DirectionsCarIcon />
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

        // params.set("oneBed", String(oneBed))
        // params.set("twoBeds", String(twoBeds))
        // params.set("threeBeds", String(threeBeds))

        params.set("organizedTransport", String(organizedTransport))
        params.set("ownTransport", String(ownTransport))

        params.set("stars", numStars.toString())

        replace(`${pathname}?${params.toString()}`)
    }

    const theme = createTheme({
        palette: {
            primary: {
                main: pink[800],
                dark: pink[700]
            },
        },
        // components: {
        //     MuiFormLabel: {
        //         styleOverrides: {
        //             root: {
        //                 fontSize: 8,
        //             }
        //         }
        //     },
        typography: {
            fontFamily: [
            ].join(','),
        },
    })

    const filters: React.JSX.Element[] = [
        <Sorting key="Poređaj po" />,
        <Price price={new Variable(price, setPrice)} key="Cena" />,
        <Checkboxes options={numDaysOptions} key="Dužina putovanja" />,
        <Checkboxes options={transportationOptions} key="Način transporta" />,
        <Checkboxes options={propertyTypeOptions} key="Tip smeštaja" />,
        <NumStars numStars={new Variable(numStars, setNumStars)} key="Zvezdice smeštaja" />]

    const [showFilter, setShowFilter] = React.useState<boolean>(true)

    useEffect(() => {
        if (window.innerWidth < 1024)
            setShowFilter(false)
    }, [])

    return (
        <ThemeProvider theme={theme}>
            <div className="relative">
                <div className="block lg:hidden mb-1">
                    <Button
                        sx={{ height: '50px' }}
                        variant="contained"
                        onClick={() => setShowFilter(!showFilter)}
                    >
                        <TuneIcon />
                    </Button>
                </div>
                {showFilter &&
                    <form onSubmit={(event) => { handleSubmit(event) }}>
                        <Card className="absolute lg:static flex border border-secondary" >
                            <CardContent >
                                <div className="text-center font-bold text-xl mb-1">
                                    Filteri
                                </div>
                                {filters.map((filter) => {
                                    return <div key={filter.key}>
                                        <Divider className="mt-1 bg-primary" />
                                        <div className="text-center font-semibold pt-2 pb-1">
                                            {filter.key}
                                        </div>
                                        {filter}
                                    </div>
                                })}
                                <div className="grid justify-items-center mt-3">
                                    <Button
                                        sx={{ width: "220px" }}
                                        type="submit" variant="contained">
                                        <FilterListIcon />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>}
            </div>
        </ThemeProvider>
    );
}