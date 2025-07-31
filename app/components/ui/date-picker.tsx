'use client'

import { Variable } from '@/app/lib/utils'
import { createTheme, GlobalStyles, ThemeProvider } from '@mui/material'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import EventIcon from '@mui/icons-material/Event'
import { DatePicker as MuiDatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { Dayjs } from 'dayjs'
import 'dayjs/locale/sr'

export default function DatePicker({
    date,
    label,
    centered = false,
    paddingY,
    ariaLabel,
}: {
    date: Variable<Dayjs | null>,
    label?: string,
    centered?: boolean,
    paddingY?: string,
    ariaLabel?: string,
}) {
    const theme = createTheme({
        palette: {
            primary: {
                main: '#ae174d',
                dark: '#ae174d',
            },
        },
        typography: {
            fontFamily: [
            ].join(','),
        },
    })

    return (
        <div className='relative'>
            <ThemeProvider theme={theme}>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale='sr'>
                    <GlobalStyles styles={{
                        '.MuiPickersPopper-root': {
                            '& .MuiPaper-root': {
                                borderRadius: '0.75rem'
                            },
                            '& .MuiPickersPopper-paper': {
                                transform: 'translateY(0.5rem) !important'
                            },
                            '& .MuiDayCalendar-root': {
                                '& .MuiPickersDay-root': {
                                    fontSize: '0.9rem !important',
                                },
                                '& .MuiDayCalendar-weekDayLabel': {
                                    fontSize: '0.9rem !important',
                                }
                            },
                        },
                    }} />
                    <MuiDatePicker
                        className={`w-full h-full [&_.MuiInputBase-root]:text-[0.9rem] [&_.MuiInputBase-root]:tracking-wide [&_.MuiInputAdornment-root_.MuiSvgIcon-root]:text-primary [&_.MuiOutlinedInput-root_fieldset]:border-none max-xl:[&_.MuiInputAdornment-root]:hidden ${centered ? '[&_.MuiInputBase-input]:text-center' : ''} ${label ? '[&_.MuiInputBase-input]:translate-y-[1px] [&_.MuiInputLabel-root]:font-semibold [&_.MuiInputLabel-root]:text-foreground [&_.MuiInputLabel-root]:text-[0.9rem] [&_.MuiInputLabel-root.MuiInputLabel-shrink]:mt-[7px] [&_.MuiInputLabel-root.MuiInputLabel-shrink]:text-base' : ''} ${paddingY ? '[&_.MuiInputBase-input]:py-5' : ''}`}
                        value={date.get}
                        onChange={(newDate) => date.set(newDate)}
                        label={label}
                        disablePast
                        aria-label={ariaLabel}
                    />
                </LocalizationProvider>
                <div className='absolute xl:hidden right-5 top-1/2 -translate-y-1/2 pointer-events-none z-10'>
                    <EventIcon className='text-primary' />
                </div>
            </ThemeProvider>
        </div>
    )
}