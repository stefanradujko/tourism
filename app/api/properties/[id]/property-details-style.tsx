"use client"

import { Property, Room, Tour, Variable, Image, TourIcon, PropertyIcon } from "@/app/lib/utils";
import TourTable from "./tour-table";
import { Divider, Rating } from "@mui/material";
import React, { useState } from "react";
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import NoMealsRoundedIcon from '@mui/icons-material/NoMealsRounded';
import DirectionsBusRoundedIcon from '@mui/icons-material/DirectionsBusRounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import BrunchDiningIcon from '@mui/icons-material/BrunchDining';
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded';
import LocalParkingIcon from '@mui/icons-material/LocalParking';
import SpaIcon from '@mui/icons-material/Spa';
import ImageSlider from "./image-slider";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import NextImage from "next/image";

export default function PropertyDetailsStyle({ property, images, tours, rooms }: { property: Property, images: Image[], tours: Tour[], rooms: Room[] }) {
    const [currentTour, setCurrentTour] = React.useState<number>(0)
    const [activeTooltip, setActiveTooltip] = useState<number | null>(null);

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

    return (
        <div className="grid gap-10 p-5 sm:p-10 bg-white">
            <div className="text-3xl font-bold flex flex-wrap items-center justify-center gap-2">
                {property.name}
                <Rating value={property.stars} size="medium" readOnly />
            </div>
            <div className="grid md:grid-cols-3 gap-8">
                <div className="flex flex-col gap-4">
                    <div className="grid grid-flow-col justify-between items-center text-gray-700">
                        <div className="flex items-center gap-1">
                            <LocationOnIcon fontSize="small" className="text-primary" />
                            <span>{property.location} · {property.country}</span>
                        </div>
                        <div className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                            {property.type}
                        </div>
                    </div>
                    <div className="grid grid-flow-col justify-between items-center bg-gray-50 p-4 rounded-lg">
                        <NextImage
                            className="h-8"
                            src={'/' + property.agencyLogoUrl}
                            alt={`${property.name} logo`}
                            width={30}
                            height={30}
                        />
                        <div className="flex items-center gap-2 text-gray-700">
                            <PhoneIcon fontSize="small" className="text-primary" />
                            {property.agencyPhone}
                        </div>
                    </div>
                    <div>
                        Mape
                    </div>
                </div>
                <div className="w-full md:col-span-2">
                    <ImageSlider images={images} />
                </div>
            </div>
            <Divider />
            <div className="xl:px-24 text-gray-700 leading-relaxed -my-2">
                {property.description}
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
                {propertyIcons.map((propertyIcon, i) => {
                    return propertyIcon.enabled && (
                        <div key={i} className="border flex items-center gap-2 p-3 border-stone-200 rounded-lg shadow-lg hover:shadow-inner transition-shadow duration-1000 cursor-default">
                            <div className="text-primary">{propertyIcon.icon}</div>
                            <div className="text-gray-700">{propertyIcon.label}</div>
                        </div>
                    )
                })}
            </div>
            <Divider />
            <div className="w-full overflow-auto">
                <TourTable tours={tours} rooms={rooms} currentTour={new Variable<number>(currentTour, setCurrentTour)} />
            </div>
            <div className="flex flex-col sm:flex-row xl:px-24 gap-10 xl:gap-16">
                <div className="flex justify-evenly sm:flex-col items-center justify-self-start gap-4">
                    {tourIcons.map((tourIcon, i) => {
                        return (
                            <div
                                key={i}
                                className="relative"
                                onMouseEnter={() => setActiveTooltip(i)}
                                onMouseLeave={() => setActiveTooltip(null)}
                            >
                                <div className="w-12 h-12 flex items-center justify-center text-white bg-primary rounded-lg hover:scale-105 transition-all duration-200 ease-linear shadow-lg cursor-default">
                                    {tourIcon.icon}
                                </div>
                                {activeTooltip === i && (
                                    <div className="w-max border border-border absolute top-14 left-1/2 -translate-x-1/2 bg-white text-gray-700 px-3 py-2 rounded-lg shadow-md z-50 text-sm">
                                        {tourIcon.label}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
                <div className="text-gray-700 leading-relaxed -my-2">
                    {tours[currentTour].description}
                </div>
            </div>
        </div>
    );
}