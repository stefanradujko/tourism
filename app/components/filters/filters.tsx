"use client"

import Checkboxes from "./checkboxes";
import NumStars from "./num-stars";
import Price from "./price";
import { CheckboxOptions, SelectOptions, Variable } from "../../lib/utils";
import { Button, createTheme, Divider, ThemeProvider } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { pink } from "@mui/material/colors";
import ApartmentIcon from '@mui/icons-material/Apartment';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import HolidayVillageIcon from '@mui/icons-material/HolidayVillage';
import FilterListIcon from '@mui/icons-material/FilterList';
import TuneIcon from '@mui/icons-material/Tune';
import Sorting from "./sorting";
import NumDays from "./num-days";
import Agencies from "./agencies";

export default function Filters() {
    const params = new URLSearchParams(useSearchParams());
    const pathname = usePathname()
    const { replace } = useRouter()

    const paramNumDays: string = params.get("numDays") || "Sve"
    const paramAgency: string = params.get("agency") || "Sve"
    const paramAppartment: string = params.get("appartment") || "true"
    const paramHotel: string = params.get("hotel") || "true"
    const paramOrganizedTransport: string = params.get("organizedTransport") || "true"
    const paramOwnTransport: string = params.get("ownTransport") || "true"
    const paramNumStars: string = params.get("stars") || "1"
    const paramPriceFrom: string = params.get("priceFrom") || "10"
    const paramPriceTo: string = params.get("priceTo") || "10000"

    const [numDaysOptions, setNumDaysOptions] = React.useState<string[]>([])
    const [numDays, setNumDays] = React.useState<string>(paramNumDays)

    const [agencyOptions, setAgencyOptions] = React.useState<{ name: string, logoUrl: string }[]>([])
    const [agency, setAgency] = React.useState<{ name: string, logoUrl: string }>({ name: "Sve", logoUrl: "logo.svg" })

    useEffect(() => {
        if (window.innerWidth < 640) {
            setShowFilter(false)
        }

        const fetchNumDays = async () => {
            const response = await fetch("/api/num-days")
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            setNumDaysOptions(["Sve", ...await response.json()])
        }
        fetchNumDays()

        const fetchAgencyLogos = async () => {
            const response = await fetch("/api/agencies")
            if (!response.ok) {
                throw new Error(await response.statusText)
            }
            const agencies = [{ name: "Sve", logoUrl: "logo.svg" }]
            agencies.push(...await response.json())

            setAgencyOptions(agencies)
            setAgency({ name: paramAgency, logoUrl: agencies.find((option: { name: string, logoUrl: string }) => option.name == paramAgency)?.logoUrl || "" })
        }
        fetchAgencyLogos()
    }, [])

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

        params.set("numDays", numDays)

        params.set("agency", agency.name)

        params.set("appartment", String(appartment))
        params.set("hotel", String(hotel))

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
        typography: {
            fontFamily: [
                'Newsreader'
            ].join(','),
        },
    })

    const filters: React.JSX.Element[] = [
        <Sorting key="Poređaj po" />,
        <Price price={new Variable(price, setPrice)} key="Cena" />,
        <NumDays numDaysOptions={numDaysOptions} numDays={new Variable(numDays, setNumDays)} key="Dužina putovanja" />,
        <Agencies agencyOptions={agencyOptions} agency={new Variable(agency, setAgency)} key="Agencija" />,
        <Checkboxes options={transportationOptions} key="Način transporta" />,
        <Checkboxes options={propertyTypeOptions} key="Tip smeštaja" />,
        <NumStars numStars={new Variable(numStars, setNumStars)} key="Zvezdice smeštaja" />]

    const [showFilter, setShowFilter] = React.useState<boolean>(true)

    return (
        <ThemeProvider theme={theme}>
            <div className="relative">
                <div className="sm:hidden bg-white w-screen p-3 border-t border-border">
                    <Button
                        className="w-full"
                        variant="contained"
                        onClick={() => setShowFilter(!showFilter)}
                    >
                        <TuneIcon className="text-white my-1" />
                    </Button>
                </div>
                {showFilter &&
                    <form onSubmit={(event) => { handleSubmit(event) }}>
                        <div className="fixed sm:static inset-3 bottom-16 border border-border grid sm:block px-2 justify-center bg-white rounded-lg shadow-lg">
                            <div className="overflow-auto sm:overflow-hidden max-h-screen sm:max-h-full w-screen sm:w-auto grid justify-center gap-3 p-4">
                                <div className="text-center font-bold text-xl">
                                    <FilterListIcon className="text-primary mb-1 mr-1" />
                                    Filteri
                                </div>
                                <Divider className="bg-primary" />
                                {filters.map((filter, i) => {
                                    return <div key={i} className="flex flex-col items-center">
                                        <div className="text-center font-semibold mb-3">
                                            {filter.key}
                                        </div>
                                        {filter}
                                    </div>
                                })}
                                <div className="mt-2 transition-transform duration-100 ease-linear hover:scale-105 active:scale-95">
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        className="w-full"
                                        disableTouchRipple
                                        sx={{ borderRadius: '0.5rem' }}
                                    >
                                        <div className="py-1">
                                            <FilterListIcon fontSize="small" className="mb-1 mr-1" />
                                            Primeni filtere
                                        </div>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </form>}
            </div>
        </ThemeProvider>
    );
}