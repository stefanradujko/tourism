import { pink } from "@mui/material/colors";
import { Variable } from "../../lib/utils";
import { Autocomplete, TextField } from "@mui/material";

export default function Location({ locations, chosenLocation }: { locations: string[], chosenLocation: Variable<string | null> }) {
    return (
        <div className="flex w-full">
            <Autocomplete className="w-32 xl:w-44" sx={{
                '& .MuiAutocomplete-inputRoot:hover': {
                    backgroundColor: 'rgba(194, 24, 91, 0.03)',
                },
                '& .MuiInputLabel-root': {
                    fontWeight: 'bold',
                    color: pink[800],
                    marginTop: '-1px',
                },
                '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                    marginTop: '6px'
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
                onChange={(_event, value) => chosenLocation.set(value)}
                value={chosenLocation.get}
                disablePortal
                options={locations}
                renderInput={(params) => <TextField {...params} label="Lokacija" />}
            />
        </div>
    );
}