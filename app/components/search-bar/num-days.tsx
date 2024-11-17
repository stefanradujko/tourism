"use client"

import { Box, Button, Card, CardContent, Checkbox, ClickAwayListener, FormControlLabel, FormGroup } from "@mui/material";
import { CheckboxOptions } from "../utils"
import React from "react";

export default function NumDays({ options }: { options: CheckboxOptions[] }) {
    const [open, setOpen] = React.useState(false)

    function handleClickAway(): void {
        setOpen(false)
    }
    function openPopover(): void {
        setOpen((prev) => !prev)
    }

    return (
        <ClickAwayListener onClickAway={handleClickAway}>
            <Box>
                <Button variant="outlined" onClick={openPopover}>
                    Broj dana
                </Button>
                {open &&
                    <Card sx={{ maxWidth: 200 }} variant="outlined">
                        <CardContent>
                            <FormGroup>
                                <ul>
                                    {options.map((days) => {
                                        return <li key={days.name}>
                                            <FormControlLabel checked={days.isChecked} onChange={(_event, checked) => days.setChecked(checked)} control={<Checkbox />} label={days.name} />
                                        </li>
                                    })}
                                </ul>
                            </FormGroup>
                        </CardContent>
                    </Card>
                }
            </Box>
        </ClickAwayListener>
        // < Popover open={open} onOpenChange={setOpen} >
        //     <PopoverTrigger asChild>
        //         <Button id="foo" variant="outline" role="combobox" aria-expanded={open} >
        //             {!five && !ten && !fifteen && "Broj dana"}
        //             {five && <Badge>5</Badge>}
        //             {ten && <Badge>10</Badge>}
        //             {fifteen && <Badge>15</Badge>}
        //         </Button>
        //     </PopoverTrigger>
        //     <PopoverContent>
        //         <ul>
        //             {numDays.map((days) => {
        //                 return <li key={days}>
        //                     <FormField name={days} render={({ field }) => {
        //                         return <FormItem>
        //                             <FormControl>
        //                                 <Checkbox id={days} checked={field.value} onCheckedChange={(checked) => { handleCheckbox(checked, field, days, map) }} />
        //                             </FormControl>
        //                             <label htmlFor={days}>{days}</label>
        //                         </FormItem >
        //                     }} />
        //                 </li>
        //             })}
        //         </ul>
        //     </PopoverContent>
        // </Popover>
    );
}
