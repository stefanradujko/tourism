'use client'

import { Variable } from '@/app/lib/utils';
import { createTheme, GlobalStyles, ThemeProvider } from '@mui/material';
import { pink } from '@mui/material/colors';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker as MuiDatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { Dayjs } from 'dayjs';
import 'dayjs/locale/sr';

export default function DatePicker({ date, label }: { date: Variable<Dayjs | null>, label?: string }) {
    const theme = createTheme({
        palette: {
            primary: {
                main: pink[800],
                dark: pink[700],
            },
        },
        typography: {
            caption: {
                fontSize: 19,
            },
            fontFamily: [
            ].join(','),
        },
    })

    return (
        <ThemeProvider theme={theme}>
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale='sr'>
                <GlobalStyles styles={{
                    '.MuiPickersPopper-root': {
                        '& .MuiPaper-root': {
                            borderRadius: '0.5rem'
                        },
                        '& .MuiPickersPopper-paper': {
                            transform: 'translateY(0.25rem) !important'
                        },
                    },
                }} />
                <MuiDatePicker
                    className={`w-full h-full [&_.MuiInputBase-input]:text-[19px] [&_.MuiInputAdornment-root_.MuiSvgIcon-root]:text-primary [&_.MuiOutlinedInput-root_fieldset]:border-none ${label ? '[&_.MuiInputBase-input]:translate-y-[2px] [&_.MuiInputLabel-root]:font-bold [&_.MuiInputLabel-root]:text-[19px] [&_.MuiInputLabel-root]:text-primary [&_.MuiInputLabel-root.MuiInputLabel-shrink]:mt-2' : ''}`}
                    value={date.get}
                    onChange={(newDate) => date.set(newDate)}
                    label={label}
                    disablePast
                />
            </LocalizationProvider>
        </ThemeProvider>
    );
}