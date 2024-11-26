import { Box, Button, Card, CardContent, ClickAwayListener } from "@mui/material"
import { handleClickAway, openPopover, Variable } from "../../lib/utils"
import React from "react"

export default function People({ numPeople }: { numPeople: Variable<number> }) {
    const [open, setOpen] = React.useState(false)

    const changePeople = (value: number): void => {
        if (value >= 1 && value < 10)
            numPeople.set(value)
    }

    return (
        <ClickAwayListener onClickAway={() => handleClickAway(setOpen)}>
            <Box sx={{ position: 'relative' }}>
                <Button variant="outlined" onClick={() => openPopover(setOpen)}>
                    <div>Broj ljudi</div>
                    <div>{numPeople.get}</div>
                </Button>
                {open &&
                    <Card sx={{ minWidth: 230, position: 'absolute' }} variant="outlined">
                        <CardContent>
                            <div >
                                <Button variant="outlined" onClick={() => changePeople(numPeople.get + 1)}>+</Button>
                                {numPeople.get}
                                <Button variant="outlined" onClick={() => changePeople(numPeople.get - 1)}>-</Button>
                            </div>
                        </CardContent>
                    </Card>
                }
            </Box>
        </ClickAwayListener>
    )
}