import { Variable } from '../../lib/utils';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import "dayjs/locale/sr";
import React from 'react';

export default function StartDatePicker({ date }: { date: Variable<Dayjs | null> }) {
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="sr">
            <DatePicker
                value={date.get}
                onChange={(newDate) => date.set(newDate)}
                label="Izaberite najraniji datum polaska"
                disablePast
            />
        </LocalizationProvider>
    );
}
