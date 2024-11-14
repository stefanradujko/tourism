import { Checkbox, FormControlLabel, FormGroup } from "@mui/material"
import { CheckboxOptions } from "../utils"

export default function NumBeds({ options }: { options: CheckboxOptions[] }) {
    return (
        <FormGroup>
            <ul>
                {options.map((beds) => {
                    return <li key={beds.name}>
                        <FormControlLabel checked={beds.isChecked} onChange={(_event, checked) => beds.setChecked(checked)} control={<Checkbox />} label={beds.name} />
                    </li>
                })}
            </ul>
        </FormGroup>
    );
}