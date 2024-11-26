import { CheckboxOptions } from "../../lib/utils";
import { Checkbox, FormControlLabel, FormGroup } from "@mui/material";

export default function Checkboxes({ options }: { options: CheckboxOptions[] }) {
    return (
        <FormGroup>
            <ul>
                {options.map((days) => {
                    return <li key={days.name}>
                        <FormControlLabel checked={days.isChecked} onChange={(_event, checked) => days.setChecked(checked)} control={<Checkbox />} label={days.name} />
                    </li>
                })}
            </ul>
        </FormGroup>
    );
}
