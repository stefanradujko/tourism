"use client"

import { Property, Room, Tour, Image as DbImage, Variable, TourIcon, PropertyIcon } from "@/app/lib/utils";
import TourTable from "./tour-table";
import { Divider, Rating, Tooltip } from "@mui/material";
import { LayoutGrid } from "./layout-grid";
import React, { useEffect } from "react";
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import NoMealsRoundedIcon from '@mui/icons-material/NoMealsRounded';
import DirectionsBusRoundedIcon from '@mui/icons-material/DirectionsBusRounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import BrunchDiningIcon from '@mui/icons-material/BrunchDining';
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded';
import LocalParkingIcon from '@mui/icons-material/LocalParking';
import SpaIcon from '@mui/icons-material/Spa';
import Image from 'next/image';

const generateColSpan = (): number[] => {
    return [1, 2, 1, 2, 2, 1, 2, 1]
}


export default function PropertyDetailsStyle({ property, images, tours, rooms }: { property: Property, images: DbImage[], tours: Tour[], rooms: Room[] }) {
    const [currentTour, setCurrentTour] = React.useState<number>(0)

    const tourIcons: TourIcon[] = [
        { icon: tours[currentTour].transport == "Organizovan" ? <DirectionsBusRoundedIcon /> : <DirectionsCarRoundedIcon />, label: tours[currentTour].transport == "Organizovan" ? "Organizovan prevoz" : "Sopstveni prevoz" },
        { icon: <div className="font-bold text-center">{tours[currentTour].numDays}</div>, label: tours[currentTour].numDays + " dana" },
        { icon: tours[currentTour].breakfast ? <RestaurantRoundedIcon /> : <NoMealsRoundedIcon />, label: tours[currentTour].breakfast ? "Doručak" : "Bez doručka" }
    ]

    const propertyIcons: PropertyIcon[] = [
        { enabled: property.restaurant == true, icon: <BrunchDiningIcon />, label: "Restoran" },
        { enabled: property.gym == true, icon: <FitnessCenterRoundedIcon />, label: "Teretana" },
        { enabled: property.parking == true, icon: <LocalParkingIcon />, label: "Parking" },
        { enabled: property.spa == true, icon: <SpaIcon />, label: "Spa centar" },
    ]

    useEffect(() => {
        window.addEventListener('scroll', function () {
            const scrollElement = document.getElementById('scrollElement')
            const scrollPosition = window.scrollY

            if (scrollPosition > 300 && scrollPosition <= 950) {
                scrollElement!.style.backgroundColor = 'rgb(168 162 158)'
            }
            else if (scrollPosition > 950) {
                scrollElement!.style.backgroundColor = 'rgb(87 83 78)'
            } else {
                scrollElement!.style.backgroundColor = 'rgb(245 245 244)'
            }
        })
    }, [])

    return (
        <div className="grid gap-14 p-12 bg-white bg-stone">
            <div className="grid md:grid-cols-3 gap-8 pt-4">
                <div className="flex flex-col gap-4">
                    <div className="text-2xl font-bold flex items-center gap-2 mb-3">
                        {property.name}
                        <Rating value={property.stars} size="medium" readOnly />
                    </div>
                    <div className="grid grid-flow-col justify-between items-center">
                        <div>
                            {property.location}
                            ·
                            {property.country}
                        </div>
                        <div>
                            {property.type}
                        </div>
                    </div>
                    <div className="grid grid-flow-col justify-between items-center">
                        <div>
                            <Image src={'/' + property.agencyLogoUrl} alt="Logo agencije" className="h-8" />
                        </div>
                        <div>
                            {property.agencyPhone}
                        </div>
                    </div>
                    <div className="">
                        Mape
                    </div>
                </div>
                <div className="w-full h-[500px] col-span-2">
                    <LayoutGrid images={images} colSpan={generateColSpan()} />
                </div>
            </div>
            <Divider />
            <div className="xl:px-16">
                {property.description}
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
                {propertyIcons.map((propertyIcon, i) => {
                    return propertyIcon.enabled && <div key={i} className="border flex items-center gap-1 p-3 border-stone-400 rounded-xl shadow-md">
                        <div className="text-primary"> {propertyIcon.icon} </div>
                        <div className="text-stone-900 text-sm"> {propertyIcon.label} </div>
                    </div>
                })}
            </div>
            <Divider />
            <div className="grid grid-cols-5 xl:px-32">
                <div className="grid grid-rows-3 justify-start items-center">
                    {tourIcons.map((tourIcon, i) => {
                        return <Tooltip key={i} title={tourIcon.label}>
                            <div className="text-white bg-gradient-to-br from-orange-500 via-pink-600 to-purple-700 rounded-full p-3 hover:scale-110 transition-all duration-200 ease-linear">
                                {tourIcon.icon}
                            </div>
                        </Tooltip>
                    })}
                </div>
                <div className="col-span-4">
                    {tours[currentTour].description}
                </div>
            </div >
            <div>
                <TourTable tours={tours} rooms={rooms} currentTour={new Variable<number>(currentTour, setCurrentTour)} />
            </div>
        </div >
    );
}