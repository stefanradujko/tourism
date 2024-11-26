import { Variable } from "../../lib/utils";
import { Autocomplete, TextField } from "@mui/material";

export default function Location({ locations, chosenLocation }: { locations: string[], chosenLocation: Variable<string> }) {
    const handleSubmit = (location: string | null): void => {
        location == null ? chosenLocation.set(chosenLocation.get) : chosenLocation.set(location)
    }

    return (
        <Autocomplete sx={{ minWidth: 200 }}
            onChange={(_event, value) => handleSubmit(value)}
            disablePortal
            options={locations}
            renderInput={(params) => <TextField {...params} label={chosenLocation.get} />}
        />
    );
}