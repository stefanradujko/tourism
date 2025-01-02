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
                className="w-40 sm:w-full"
                sx={{
                    '& .MuiInputLabel-root': {
                        fontWeight: 'bold',
                        color: 'purple',
                        marginTop: '6px'
                    },
                    '& .MuiInputAdornment-root .MuiSvgIcon-root': {
                        color: 'rgb(145, 28, 150)'
                    },
                }}
                value={date.get}
                onChange={(newDate) => date.set(newDate)}
                label="Najraniji datum polaska"
                disablePast
            />
        </LocalizationProvider>
    );
}
