import { Variable } from "../../lib/utils";
import { Autocomplete, TextField } from "@mui/material";

export default function Location({ locations, chosenLocation }: { locations: string[], chosenLocation: Variable<string | null> }) {
    return (
        <div className="flex w-full">
            <Autocomplete className="w-32 sm:w-44" sx={{
                '& .MuiInputLabel-root': {
                    fontWeight: 'bold',
                    color: 'purple',
                    marginTop: '-1px'
                },
                '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                    marginTop: '6px'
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