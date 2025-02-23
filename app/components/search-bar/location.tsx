import { pink } from "@mui/material/colors";
import { Variable } from "../../lib/utils";
import { Autocomplete, TextField } from "@mui/material";

export default function Location({ locations, chosenLocation }: { locations: string[], chosenLocation: Variable<string | null> }) {
    return (
        <Autocomplete sx={{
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
            '& .MuiOutlinedInput-root': {
                '& fieldset': {
                    border: 'none',
                },
            },
        }}
            onChange={(_event, value) => chosenLocation.set(value)}
            value={chosenLocation.get}
            disablePortal
            options={locations}
            renderInput={(params) => <TextField {...params} label="Lokacija" />}
        />
    );
}