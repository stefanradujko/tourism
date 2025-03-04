import { CheckboxOptions } from "../../lib/utils";
import { Checkbox, FormControlLabel, FormGroup } from "@mui/material";

export default function Checkboxes({ options }: { options: CheckboxOptions[] }) {
    return (
        <div className="space-y-2">
            {options.map((option) => {
                return <div key={option.name} className="text-gray-800 border border-stone-200 rounded-lg hover:border-primary hover:text-primary hover:shadow-lg transition-all duration-100 py-1">
                    <FormControlLabel
                        checked={option.isChecked}
                        onChange={(_event, checked) => option.setChecked(checked)}
                        label=<div className="grid grid-cols-[120px_40px]">
                            <div className="justify-self-center">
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
        </div>
    );
}
