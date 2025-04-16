import { useState } from 'react';
import { PropertyAggregate, RoomAggregate, Image, SelectOption, Tour, Variable } from '@/app/lib/utils';
import dayjs from 'dayjs';
import { createTheme, GlobalStyles, Rating, ThemeProvider } from '@mui/material';
import Select from '@/app/components/ui/select';
import Button from '@/app/components/ui/button';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { pink } from '@mui/material/colors';
import prisma from '@/app/lib/db';
import Style from './style';

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
    //guard for not logged in
    const id = (await params).id

    const emptyProperty: PropertyAggregate = {
        id: "",
        name: "",
        country: "",
        location: "",
        description: {},
        additionalInfo: {},
        type: "",
        stars: 0,
        restaurant: false,
        bar: false,
        gym: false,
        parking: false,
        spa: false,
        pool: false,
        wifi: false,
        beach: false,
        "skiTrack": false,
        games: false,
        agencyLogoUrl: "",
    }
    if (id === "new") {
        return <Style paramProperty={emptyProperty} paramImages={[]} paramTours={[]} paramRooms={[]} />
    }
    const [property, images, tours, rooms] = await Promise.all([
        prisma.$queryRaw<PropertyAggregate[]>`
                SELECT id, name, country, location, description, "additionalInfo", type, stars, restaurant, bar, gym, parking, spa, pool, wifi, beach, "skiTrack"
                FROM Property
                WHERE id=${id}::uuid
            `,
        prisma.$queryRaw<Image[]>`
                SELECT id, "imageUrl"
                FROM Image
                WHERE "propertyId"=${id}::uuid
            `,
        prisma.$queryRaw<Tour[]>`
                SELECT id, "startDate", "numDays", transport, "mealPlan", discount, offer
                FROM Tour
                WHERE "propertyId"=${id}::uuid
            `,
        //remove tourid from room
        prisma.$queryRaw<RoomAggregate[]>`
                SELECT id, name, "numSingleBeds", "numDoubleBeds", "numSofaBeds", size, balcony, "airCondition", 
                       fridge, kitchen, "privateBathroom", tv, "numRequiredAdults", "numOptionalPeople", "onlyOptionalChildren"
                FROM Room
                WHERE "propertyId" = ${id}::uuid
            `
    ]);
    for (const image of images) {
        image.imageUrl = "/" + image.imageUrl;
    }
    return (
        <Style paramProperty={property[0]} paramImages={images} paramTours={tours} paramRooms={rooms} />
    )
}