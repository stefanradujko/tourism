import { Variable } from "../../lib/utils";
import { Slider } from "@mui/material";

function valuetext(value: number) {
    return `${value}$`;
}

export default function Price({ price }: { price: Variable<number[]> }) {
    return (
        <Slider
            value={price.get}
            onChange={(_event, value: number | number[]) => price.set(value as number[])}
            step={10}
            min={10}
            max={10000}
            valueLabelDisplay="on"
            valueLabelFormat={valuetext}
        />
    );
}