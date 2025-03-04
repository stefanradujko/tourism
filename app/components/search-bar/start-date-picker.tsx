import { Variable } from '../../lib/utils';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import "dayjs/locale/sr";
import React from 'react';
import { pink } from '@mui/material/colors';
import { GlobalStyles } from '@mui/material';

export default function StartDatePicker({ date }: { date: Variable<Dayjs | null> }) {
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="sr">
            <GlobalStyles styles={{
                '.MuiPickersPopper-root .MuiPaper-root': {
                    borderRadius: '0.5rem'
                },
            }} />
            <DatePicker
                sx={{
                    '& .MuiInputBase-input': {
                        fontSize: '19px',
                        transform: 'translateY(2px)',
                    },
                    '& .MuiInputLabel-root': {
                        fontWeight: 'bold',
                        fontSize: '19px',
                        color: pink[800],
                    },
                    '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                        marginTop: '8px',
                    },
                    '& .MuiInputAdornment-root .MuiSvgIcon-root': {
                        color: pink[800]
                    },
                    '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                            border: 'none',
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
