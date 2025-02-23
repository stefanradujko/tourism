import { CheckboxOptions } from "../../lib/utils";
import { Checkbox, FormControlLabel, FormGroup } from "@mui/material";

export default function Checkboxes({ options }: { options: CheckboxOptions[] }) {
    return (
        <FormGroup>
            {options.map((option) => {
                return <div key={option.name} className="border border-stone-700 mb-2">
                    <FormControlLabel
                        checked={option.isChecked}
                        onChange={(_event, checked) => option.setChecked(checked)}
                        label=<div className="grid grid-cols-[100px_60px] hover:text-primary">
                            <div>
                                {option.name}
                            </div>
                            <div className="justify-self-end">
                                {option.icon}
                            </div>
                        </div>
                        control={<Checkbox sx={{ marginLeft: "16px", color: "primary", '&.Mui-checked': { color: "primary" } }}
                        />}
                    />
                </div>
            })}
        </FormGroup>
    );
}
