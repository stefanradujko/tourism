import { Variable } from "../../lib/utils";
import { Autocomplete, TextField } from "@mui/material";

export default function Location({ locations, chosenLocation }: { locations: string[], chosenLocation: Variable<string | null> }) {
    const handleSubmit = (location: string | null): void => {
        chosenLocation.set(location)
    }

    return (
        <Autocomplete className="w-44" sx={{
            '& .MuiInputLabel-root': {
                fontWeight: 'bold',
                color: 'purple',
                marginTop: '-1px'
            },
            '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                marginTop: '6px'
            },
        }}
            onChange={(_event, value) => handleSubmit(value)}
            value={chosenLocation.get}
            disablePortal
            options={locations}
            renderInput={(params) => <TextField {...params} label="Lokacija" />}
        />
    );
}