import { pink } from '@mui/material/colors';
import { Variable } from '../../lib/utils';
import { Autocomplete as MuiAutocomplete, TextField, createTheme, ThemeProvider, GlobalStyles } from '@mui/material';

export default function Autocomplete({ locations, chosenLocation, label }: { locations: string[], chosenLocation: Variable<string | null>, label?: string }) {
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
            <GlobalStyles styles={{
                '.MuiAutocomplete-popper': {
                    '& .MuiPaper-root': {
                        borderRadius: '0.5rem',
                        transform: 'translateY(0.25rem) !important'
                    }
                }
            }} />
            <MuiAutocomplete
                className={`w-full h-full [&_.MuiInputBase-input]:text-[19px] [&_.MuiOutlinedInput-root_fieldset]:border-none [&_.MuiAutocomplete-paper]:text-[19px] ${label ? '[&_.MuiInputBase-input]:translate-y-[2px] [&_.MuiInputLabel-root]:font-bold [&_.MuiInputLabel-root]:text-[19px] [&_.MuiInputLabel-root]:text-primary [&_.MuiInputLabel-root.MuiInputLabel-shrink]:mt-2' : ''}`}
                onChange={(_event, value) => chosenLocation.set(value)}
                value={chosenLocation.get}
                disablePortal
                options={locations}
                renderInput={(params) => <TextField {...params} label={label} />}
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
    );
}

