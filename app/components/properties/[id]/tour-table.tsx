"use client"

import { Room, Tour, TourIcon, Variable } from "@/app/lib/utils";
import { createTheme, Divider, Tab, Table, TableBody, TableCell, TableRow, ThemeProvider } from "@mui/material";
import { pink, purple } from "@mui/material/colors";
import dayjs from "dayjs";
import React from "react";
import TodayIcon from '@mui/icons-material/Today';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import BedOutlinedIcon from '@mui/icons-material/BedOutlined';
import SingleBedOutlinedIcon from '@mui/icons-material/SingleBedOutlined';
import ChairOutlinedIcon from '@mui/icons-material/ChairOutlined';
import EuroIcon from '@mui/icons-material/Euro';
import PersonalVideoIcon from '@mui/icons-material/PersonalVideo';
import BalconyIcon from '@mui/icons-material/Balcony';
import HeatPumpOutlinedIcon from '@mui/icons-material/HeatPumpOutlined';
import KitchenOutlinedIcon from '@mui/icons-material/KitchenOutlined';
import BathtubOutlinedIcon from '@mui/icons-material/BathtubOutlined';
import CountertopsOutlinedIcon from '@mui/icons-material/CountertopsOutlined';
import { Tabs } from "./tabs";

export default function TourTable({ tours, rooms, currentTour }: { tours: Tour[], rooms: Room[], currentTour: Variable<number> }) {
    const tourDates = (tour: Tour): string => {
        return (dayjs(tour.startDate.getTime()).format('DD.MM.YY') + " - " + dayjs(new Date(tour.startDate).setDate(tour.startDate.getDate() + tour.numDays)).format('DD.MM.YY'))
    }

    const tabs = tours.map((tour, i) => {
        return {
            title: tourDates(tour),
            value: i.toString(),
            content:
                (<Table className="border-2 border-secondary bg-white">
                    <TableBody>
                        <TableRow className="bg-secondary">
                            <TableCell><div className="text-white font-semibold"> Soba </div></TableCell>
                            <TableCell align="center"> <div className="text-white font-semibold">Br. bračnih kreveta </div></TableCell>
                            <TableCell align="center" padding="none"><div className="text-white font-semibold"> Br. standardnih kreveta </div></TableCell>
                            <TableCell align="center" padding="none"> <div className="text-white font-semibold">Br. pomoćnih ležaja </div></TableCell>
                            <TableCell align="center"> <div className="text-white font-semibold">Cena po osobi</div></TableCell>
                        </TableRow>
                        {rooms.map((room, i) => {
                            if (room.tourId != tours[currentTour.get].id)
                                return
                            // return <TableRow key={room.id} hover className={i % 2 == 0 ? "bg-stone-200" : ""}>
                            return <TableRow key={i} hover>
                                <TableCell>
                                    {room.name}
                                    <div className="ml-6 flex flex-wrap gap-2 text-green-700 font-semibold">
                                        {room.tv && <div><PersonalVideoIcon />TV</div>}
                                        {room.balcony && <div><BalconyIcon />Terasa</div>}
                                        {room.airCondition && <div><HeatPumpOutlinedIcon />Klima</div>}
                                        {room.fridge && <div><KitchenOutlinedIcon />Frizider</div>}
                                        {room.kitchen && <div><CountertopsOutlinedIcon />Kuhinja</div>}
                                        {room.privateBathroom && <div><BathtubOutlinedIcon />Privatno kupatilo</div>}
                                    </div>
                                </TableCell>
                                <TableCell align="center">
                                    <div className="flex justify-center">
                                        {room.numDoubleBeds}x<BedOutlinedIcon className="text-primary" />
                                    </div>
                                </TableCell>
                                <TableCell align="center">
                                    <div className="flex justify-center">
                                        {room.numSingleBeds}x<SingleBedOutlinedIcon className="text-primary" />
                                    </div>
                                </TableCell>
                                <TableCell align="center">
                                    <div className="flex justify-center">
                                        {room.numSofaBeds}x<ChairOutlinedIcon className="text-primary" />
                                    </div>
                                </TableCell>
                                <TableCell align="center">
                                    <div className="flex justify-center">
                                        {room.pricePerPerson}<EuroIcon fontSize="small" className="text-primary" />
                                    </div>
                                </TableCell>
                            </TableRow>
                        })}
                    </TableBody>
                </Table>)
        }
    })

    return (
        <div className="h-[800px] [perspective:1000px] relative b flex flex-col max-w-5xl mx-auto w-full  items-start justify-start">
            <Tabs currentTour={currentTour} tabs={tabs} />
        </div>
    );
}