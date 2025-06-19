import { pink } from '@mui/material/colors'
import { Variable } from '@/app/lib/utils'
import { Autocomplete as MuiAutocomplete, TextField, createTheme, ThemeProvider, GlobalStyles } from '@mui/material'
import Loading from './loading';

export default function Autocomplete({
    locations,
    chosenLocation,
    label,
    ariaLabel,
}: {
    locations: string[],
    chosenLocation: Variable<string | null>,
    label?: string,
    ariaLabel?: string,
}) {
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
                className={`w-full h-full [&_.MuiOutlinedInput-root_fieldset]:border-none ${label ? '[&_.MuiInputLabel-root]:-mt-[2px] [&_.MuiInputBase-input]:translate-y-[3px] [&_.MuiInputLabel-root]:font-bold [&_.MuiInputLabel-root]:text-lg [&_.MuiInputLabel-root]:text-primary [&_.MuiInputLabel-root.MuiInputLabel-shrink]:mt-[8px]' : ''}`}
                onChange={(_event, value) => chosenLocation.set(value)}
                value={chosenLocation.get}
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

