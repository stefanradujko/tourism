import { Checkbox, FormControlLabel, FormGroup } from "@mui/material"
import { CheckboxOptions } from "../utils";

export default function PropertyType({ options }: { options: CheckboxOptions[] }) {
    return (
        <FormGroup>
            <ul>
                {options.map((propertyType) => {
                    return <li key={propertyType.name}>
                        <FormControlLabel checked={propertyType.isChecked} onChange={(_event, checked) => propertyType.setChecked(checked)} control={<Checkbox />} label={propertyType.name} />
                    </li>
                })}
            </ul>
        </FormGroup>
    );
}