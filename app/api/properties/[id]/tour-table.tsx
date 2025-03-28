"use client"

import { Room, Tour, Variable } from "@/app/lib/utils";
import dayjs from "dayjs";
import React from "react";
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
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';

export default function TourTable({ tours, rooms, currentTour }: { tours: Tour[], rooms: Room[], currentTour: Variable<number> }) {
    const tourDates = (tour: Tour): string => {
        return (dayjs(tour.startDate.getTime()).format('DD.MM.YY') + " - " + dayjs(new Date(tour.startDate).setDate(tour.startDate.getDate() + tour.numDays)).format('DD.MM.YY'))
    }

    const handleTabClick = (index: number) => {
        currentTour.set(index);
    };

    return (
        <div>
            <div className="flex flex-wrap gap-4 mb-10">
                {tours.map((tour, index) => (
                    <button
                        key={index}
                        onClick={() => handleTabClick(index)}
                        className={`p-4 rounded-lg shadow-md 
                            ${currentTour.get === index
                                ? 'bg-primary text-white transition-colors duration-500 ease-out'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    >
                        {tourDates(tour)}
                    </button>
                ))}
            </div>

            <div key={currentTour.get} className="animate-slide-right border border-stone-200 bg-white rounded-lg overflow-scroll sm:overflow-auto">
                <table className="text-gray-600 w-full">
                    <tbody>
                        <tr className="bg-gray-50 border-b border-stone-200">
                            <th className="text-left p-2 sm:p-3 font-medium">Soba</th>
                            <th className="text-center p-2 sm:p-3 font-medium w-32">Br. bračnih kreveta</th>
                            <th className="text-center p-2 sm:p-3 font-medium w-32">Br. standardnih kreveta</th>
                            <th className="text-center p-2 sm:p-3 font-medium w-32">Br. pomoćnih ležaja</th>
                            <th className="text-center p-2 sm:p-3 font-medium w-32">Ukupna cena</th>
                        </tr>
                        {rooms.map((room, i) => {
                            if (room.tourId != tours[currentTour.get].id)
                                return null;
                            return (
                                <tr key={i} className="hover:bg-gray-50">
                                    <td className="p-2 sm:p-3">
                                        <div className="text-lg text-primary font-medium mb-1"> {room.name}</div>
                                        <div className="ml-6 flex flex-wrap min-w-40 gap-2 text-sm">
                                            {room.size && <div className="flex items-center gap-1">
                                                <ZoomOutMapIcon fontSize="small" />
                                                <div>
                                                    <span style={{ fontSize: '1.1rem' }}>
                                                        {room.size}
                                                    </span>
                                                    m<sup>2</sup>
                                                </div>
                                            </div>}
                                            {room.tv && <div className="flex items-center gap-1"><PersonalVideoIcon />TV</div>}
                                            {room.balcony && <div className="flex items-center gap-1"><BalconyIcon />Terasa</div>}
                                            {room.airCondition && <div className="flex items-center gap-1"><HeatPumpOutlinedIcon />Klima</div>}
                                            {room.fridge && <div className="flex items-center gap-1"><KitchenOutlinedIcon />Frizider</div>}
                                            {room.kitchen && <div className="flex items-center gap-1"><CountertopsOutlinedIcon />Kuhinja</div>}
                                            {room.privateBathroom && <div className="flex items-center gap-1"><BathtubOutlinedIcon />Privatno kupatilo</div>}
                                        </div>
                                    </td>
                                    <td className="">
                                        <div className="flex justify-center items-center gap-1.5 font-medium">
                                            {room.numDoubleBeds}x<BedOutlinedIcon className="text-primary" />
                                        </div>
                                    </td>
                                    <td className="">
                                        <div className="flex justify-center items-center gap-1 font-medium">
                                            {room.numSingleBeds}x<SingleBedOutlinedIcon className="text-primary" />
                                        </div>
                                    </td>
                                    <td className="">
                                        <div className="flex justify-center items-center gap-1.5 font-medium">
                                            {room.numSofaBeds}x<ChairOutlinedIcon className="text-primary" />
                                        </div>
                                    </td>
                                    <td className="">
                                        <div className="flex justify-center gap-1 font-medium text-xl items-center">
                                            <div className="mt-1">{Number(room.totalPrice)}</div>
                                            <div className="flex flex-col">
                                                {tours[currentTour.get]?.discount && (
                                                    <sup className="line-through text-gray-500">
                                                        {Number(room.totalPrice) / (1 - tours[currentTour.get].discount!)}
                                                    </sup>
                                                )}
                                                <EuroIcon fontSize="small" className="text-primary" />
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}