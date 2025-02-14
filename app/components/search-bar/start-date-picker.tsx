import { Variable } from '../../lib/utils';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import "dayjs/locale/sr";
import React from 'react';
import { pink } from '@mui/material/colors';

export default function StartDatePicker({ date }: { date: Variable<Dayjs | null> }) {
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="sr">
            <DatePicker
                className="w-40 2xl:w-44"
                sx={{
                    '& .MuiInputBase-root:hover': {
                        backgroundColor: 'rgba(194, 24, 91, 0.03)',
                    },
                    '& .MuiInputLabel-root': {
                        fontWeight: 'bold',
                        color: pink[800],
                        marginTop: '6px'
                    },
                    '& .MuiInputAdornment-root .MuiSvgIcon-root': {
                        color: pink[800]
                    },
                    '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                            borderColor: 'transparent',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: 'transparent',
                        },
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
