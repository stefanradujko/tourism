import { CheckboxOptions } from "../../lib/utils";
import { Checkbox, FormControlLabel, FormGroup } from "@mui/material";
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import DirectionsBusOutlinedIcon from '@mui/icons-material/DirectionsBusOutlined';

export default function Checkboxes({ options }: { options: CheckboxOptions[] }) {
    return (
        <FormGroup>
            <ul>
                {options.map((option) => {
                    return <li key={option.name}>
                        <FormControlLabel
                            checked={option.isChecked}
                            onChange={(_event, checked) => option.setChecked(checked)}
                            label=<div className="grid grid-cols-[120px_80px]">
                                <div className="ml-2">
                                    {option.name}
                                </div>
                                <div className="justify-self-end">
                                    {option.icon}
                                </div>
                            </div>
                            control={<Checkbox
                                sx={{ marginLeft: "14px", color: "primary", '&.Mui-checked': { color: "primary" } }}
                            />}
                        />
                    </li>
                })}
            </ul>
        </FormGroup>
    );
}
