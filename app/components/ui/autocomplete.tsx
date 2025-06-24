import { pink } from '@mui/material/colors'
import { Autocomplete as MuiAutocomplete, TextField, createTheme, ThemeProvider, GlobalStyles } from '@mui/material'
import Loading from './loading'
import React, { useEffect } from 'react'

export default function Autocomplete({
    locations,
    value,
    onChange,
    label,
    ariaLabel,
}: {
    locations: string[],
    value: string | null,
    onChange: (value: string | null) => void,
    label?: string,
    ariaLabel?: string,
}) {
    const [localValue, setLocalValue] = React.useState<string | null>(value)

    const handleChange = (event: React.SyntheticEvent, newValue: string | null) => {
        setLocalValue(newValue)
        onChange(newValue)
    }

    useEffect(() => {
        setLocalValue(value)
    }, [value])

    const theme = createTheme({
        palette: {
            primary: {
                main: pink[800],
                dark: pink[700],
            },
        },
        typography: {
            fontFamily: [
            ].join(','),
        },
    })

    return (
        <ThemeProvider theme={theme}>
            <GlobalStyles styles={{
                '.MuiAutocomplete-popper': {
                    '& .MuiPaper-root': {
                        borderRadius: '0.5rem',
                        transform: 'translateY(0.5rem) !important'
                    }
                }
            }} />
            <MuiAutocomplete
                className={`w-full h-full [&_.MuiOutlinedInput-root_fieldset]:border-none ${label ? '[&_.MuiInputBase-input]:translate-y-[3px] [&_.MuiInputLabel-root]:font-bold [&_.MuiInputLabel-root]:text-primary [&_.MuiInputLabel-root.MuiInputLabel-shrink]:mt-[8px] [&_.MuiInputLabel-root.MuiInputLabel-shrink]:text-lg' : ''}`}
                onChange={handleChange}
                value={localValue}
                disablePortal
                options={locations}
                renderInput={(params) => <TextField {...params} label={label} />}
                noOptionsText={<LoadingLocations />}
                aria-label={ariaLabel}
                slotProps={{
                    listbox: {
                        sx: {
                            padding: 0,
                            '& .MuiAutocomplete-option': {
                                padding: '12px 16px',
                            }
                        }
                    }
                }}
            />
        </ThemeProvider>
    )
}

function LoadingLocations() {
    return (
        <div className='h-14'>
            <Loading className='h-7 w-7 border-y-2' />
        </div>
    )
}

