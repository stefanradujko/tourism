import { Box, Button, Card, CardContent, ClickAwayListener } from "@mui/material"
import { handleClickAway, openPopover, Variable } from "../utils"
import React from "react"

export default function People({ adults, children }: { adults: Variable<number>, children: Variable<number> }) {
    const [open, setOpen] = React.useState(false)

    const changeAdults = (value: number) => {
        if (value >= 1 && value < 10)
            adults.set(value)
    }

    const changeChildren = (value: number) => {
        if (value >= 0 && value < 10)
            children.set(value)
    }

    return (
        <ClickAwayListener onClickAway={() => handleClickAway(setOpen)}>
            <Box sx={{ position: 'relative' }}>
                <Button variant="outlined" onClick={() => openPopover(setOpen)}>
                    <div>Odrasli</div>
                    <div>{adults.get}</div>
                    <div>Deca</div>
                    <div>{children.get}</div>
                </Button>
                {open &&
                    <Card sx={{ minWidth: 230, position: 'absolute' }} variant="outlined">
                        <CardContent>
                            <div >
                                Odrasli
                                <Button variant="outlined" onClick={() => changeAdults(adults.get + 1)}>+</Button>
                                {adults.get}
                                <Button variant="outlined" onClick={() => changeAdults(adults.get - 1)}>-</Button>
                            </div>
                            <div>
                                Deca
                                <Button variant="outlined" onClick={() => changeChildren(children.get + 1)}>+</Button>
                                {children.get}
                                <Button variant="outlined" onClick={() => changeChildren(children.get - 1)}>-</Button>
                            </div>
                        </CardContent>
                    </Card>
                }
            </Box>
        </ClickAwayListener>
    )
}