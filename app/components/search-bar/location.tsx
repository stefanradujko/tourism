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
                marginTop: '-0.1rem'
            },
            '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                marginTop: '0.34rem'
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