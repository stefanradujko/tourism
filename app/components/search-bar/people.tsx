import { Box, Button, Card, CardContent, ClickAwayListener } from "@mui/material"
import React from "react"

export default function People({ adults, setAdults, children, setChildren }: { adults: number, setAdults: any, children: number, setChildren: any }) {
    const [open, setOpen] = React.useState(false)

    function handleClickAway(): void {
        setOpen(false)
    }
    function openPopover(): void {
        setOpen((prev) => !prev)
    }

    const changeAdults = (value: number) => {
        if (value >= 1 && value < 10)
            setAdults(value)
    }

    const changeChildren = (value: number) => {
        if (value >= 0 && value < 10)
            setChildren(value)
    }

    return (
        <ClickAwayListener onClickAway={handleClickAway}>
            <Box>
                <Button variant="outlined" onClick={openPopover}>
                    <div>Odrasli</div>
                    <div>{adults}</div>
                    <div>Deca</div>
                    <div>{children}</div>
                </Button>
                {open &&
                    <Card sx={{ maxWidth: 300 }} variant="outlined">
                        <CardContent>
                            <Button variant="outlined" onClick={() => changeAdults(adults + 1)}>+</Button>
                            Odrasli
                            <Button variant="outlined" onClick={() => changeAdults(adults - 1)}>-</Button>
                            <Button variant="outlined" onClick={() => changeChildren(children + 1)}>+</Button>
                            Deca
                            <Button variant="outlined" onClick={() => changeChildren(children - 1)}>-</Button>
                        </CardContent>
                    </Card>
                }
            </Box>
        </ClickAwayListener>
        // <Popover>
        //     <PopoverTrigger asChild>
        //         <Button variant="outline">
        //             <div>Odrasli</div>
        //             <div id="people.adults">2</div>
        //             <div>Deca</div>
        //             <div id="people.children">0</div>
        //         </Button>
        //     </PopoverTrigger>
        //     <PopoverContent>
        //         <ul>
        //             {people.map((peopleTypes) => {
        //                 return <li key={peopleTypes}>
        //                     <FormField name={peopleTypes} render={({ field }) => {
        //                         return <FormItem>
        //                             <FormLabel>{peopleTypes}</FormLabel>
        //                             <div className="flex">
        //                                 <Button type="button" onClick={() => buttonSubtract(field)}>-</Button>
        //                                 <FormControl>
        //                                     <Label >{field.value}</Label>
        //                                 </FormControl>
        //                                 <Button type="button" onClick={() => buttonAdd(field)}>+</Button>
        //                             </div>
        //                         </FormItem>
        //                     }} />
        //                 </li>
        //             })}
        //         </ul>
        //     </PopoverContent>
        // </Popover>
    )
}