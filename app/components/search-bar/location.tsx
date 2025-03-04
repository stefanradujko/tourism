import { pink } from "@mui/material/colors";
import { Variable } from "../../lib/utils";
import { Autocomplete, Popper, styled, TextField } from "@mui/material";

export default function Location({ locations, chosenLocation }: { locations: string[], chosenLocation: Variable<string | null> }) {
    const StyledPopper = styled(Popper)({
        '& .MuiAutocomplete-paper': {
            borderRadius: '0.5rem',
        },
    })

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
            PopperComponent={StyledPopper}
            renderInput={(params) => <TextField {...params} label="Lokacija" />}
        />
    );
}