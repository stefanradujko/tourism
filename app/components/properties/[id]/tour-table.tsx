"use client"

import { Room, Tour } from "@/app/lib/utils";
import { createTheme, Tab, Table, TableBody, TableCell, TableRow, Tabs, ThemeProvider } from "@mui/material";
import { purple } from "@mui/material/colors";
import dayjs from "dayjs";
import React from "react";
import TodayIcon from '@mui/icons-material/Today';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import BedOutlinedIcon from '@mui/icons-material/BedOutlined';
import SingleBedOutlinedIcon from '@mui/icons-material/SingleBedOutlined';
import ChairOutlinedIcon from '@mui/icons-material/ChairOutlined';
import EuroIcon from '@mui/icons-material/Euro';

export default function TourTable({ tours, rooms }: { tours: Tour[], rooms: Room[] }) {
    const [currentTour, setCurrentTour] = React.useState<string>(tours[0].id)

    const theme = createTheme({
        palette: {
            primary: {
                main: "rgb(174 23 77)",
                dark: purple[400]
            },
        },
    })

    return (
        <ThemeProvider theme={theme}>
            <Tabs
                className="bg-secondary"
                sx={{ '& .MuiTabs-indicator': { height: 4 } }}
                variant="fullWidth"
                value={currentTour}
                onChange={(_event, value) => setCurrentTour(value)}>
                {
                    tours.map((tour) => {
                        return <Tab key={tour.id}
                            sx={{ color: "white" }}
                            className="hover:text-primary"
                            disableRipple
                            label={
                                <div className="font-semibold">
                                    {dayjs(tour.startDate.getTime()).format('DD.MM.YY')}
                                    -
                                    {dayjs(new Date(tour.startDate).setDate(tour.startDate.getDate() + tour.numDays)).format('DD.MM.YY')}
                                </div>
                            }
                            value={tour.id} />
                    })
                }
            </Tabs>
            <Table className="border-2 border-secondary">
                <TableBody>
                    <TableRow className="bg-secondary">
                        <TableCell align="center" colSpan={2}>
                            <div className="text-white flex justify-center">
                                <TodayIcon className="mr-2 text-primary" />
                                <div className="font-semibold">
                                    {tours.find(tour => tour.id == currentTour)!.numDays} dana
                                </div>
                            </div>
                        </TableCell>
                        <TableCell align="center" colSpan={3}>
                            <div className="text-white flex justify-center">
                                <DirectionsBusIcon className="mr-2 text-primary" />
                                <div className="font-semibold">
                                    {tours.find(tour => tour.id == currentTour)!.transport} prevoz
                                </div>
                            </div>
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell><div className="font-semibold"> Soba </div></TableCell>
                        <TableCell align="center"> <div className="font-semibold">Br. bračnih kreveta </div></TableCell>
                        <TableCell align="center" padding="none"><div className="font-semibold"> Br. standardnih kreveta </div></TableCell>
                        <TableCell align="center" padding="none"> <div className="font-semibold">Br. pomoćnih ležaja </div></TableCell>
                        <TableCell align="center"> <div className="font-semibold">Cena po osobi</div></TableCell>
                    </TableRow>
                    {rooms.map((room) => {
                        if (room.tourId != currentTour)
                            return
                        // return <TableRow key={room.id} hover className={i % 2 == 0 ? "bg-stone-200" : ""}>
                        return <TableRow key={room.id} hover>
                            <TableCell> {room.name} </TableCell>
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
            </Table>
        </ThemeProvider>
    );
}