import { Variable } from "../../lib/utils";
import { InputAdornment, Slider, TextField } from "@mui/material";

function valuetext(value: number) {
    return `${value}$`;
}

export default function Price({ price }: { price: Variable<number[]> }) {
    const setPriceText = (from: number, to: number): void => {
        if (isNaN(from) || isNaN(to)) {
            return
        }
        if (from <= to && from >= 10 && from <= 3000 && to >= 10 && to <= 3000) {
            price.set([from, to])
        }
    }
    const setPriceSlider = (value: number[]): void => {
        price.set(value)
        const textFieldFrom = document.getElementById('from') as HTMLInputElement;
        const textFieldTo = document.getElementById('to') as HTMLInputElement;
        if (textFieldFrom && textFieldTo) {
            textFieldFrom.value = value[0].toString()
            textFieldTo.value = value[1].toString()
        }
    }

    return (
        <div className="grid grid-rows-[60px_70px] justify-center ">
            <div className="flex items-center">
                <TextField
                    id="from"
                    className="max-w-24"
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            '& fieldset': {
                                borderColor: 'black'
                            }
                        }
                    }}
                    label="Od"
                    onChange={(event) => setPriceText(parseInt(event.target.value), price.get[1])}
                    slotProps={{
                        input: {
                            startAdornment: <InputAdornment position="start">€</InputAdornment>,
                        },
                    }}
                    size="small">
                </TextField>
                <div className="font-bold ml-2 mr-2">
                    -
                </div>
                <TextField
                    id="to"
                    className="max-w-24"
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            '& fieldset': {
                                borderColor: 'black'
                            }
                        }
                    }}
                    label="Do"
                    onChange={(event) => setPriceText(price.get[0], parseInt(event.target.value))}
                    slotProps={{
                        input: {
                            startAdornment: <InputAdornment position="start">€</InputAdornment>,
                        },
                    }}
                    size="small" >
                </TextField>
            </div>
            <Slider className="max-w-44 mt-8 justify-self-center mr-2"
                value={price.get}
                onChange={(_event, value: number | number[]) => setPriceSlider(value as number[])}
                step={10}
                min={10}
                max={3000}
                color="primary"
                valueLabelDisplay="on"
                valueLabelFormat={valuetext}
            />
        </div>
    );
}