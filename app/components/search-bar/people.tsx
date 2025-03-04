import { Box, Button, Card, CardContent, ClickAwayListener, IconButton } from "@mui/material"
import { handleClickAway, openPopover, Variable } from "../../lib/utils"
import React from "react"
import HailIcon from '@mui/icons-material/Hail';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

export default function People({ numPeople }: { numPeople: Variable<number> }) {
    const [open, setOpen] = React.useState(false)

    const changePeople = (value: number): void => {
        if (value >= 1 && value < 10)
            numPeople.set(value)
    }

    return (
        <ClickAwayListener onClickAway={() => handleClickAway(setOpen)}>
            <Box className="relative h-full">
                <Button className="h-full w-full hover:bg-transparent" disableRipple onClick={() => openPopover(setOpen)}>
                    <div className="mr-1 mt-1 text-neutral-700 text-lg">{numPeople.get}</div>
                    <HailIcon />
                </Button>
                {open &&
                    <Card className="absolute left-1/2 transform -translate-x-1/2 shadow-md mt-1 z-50" variant="outlined" sx={{ borderRadius: '0.5rem' }}>
                        <CardContent className="grid grid-cols-[120px_40px_40px_40px] justify-items-center place-items-center">
                            <div className="justify-self-start">
                                Broj Osoba:
                            </div>
                            <IconButton color="primary" onClick={() => changePeople(numPeople.get - 1)}>
                                <RemoveIcon />
                            </IconButton>
                            <div>
                                {numPeople.get}
                            </div>
                            <IconButton color="primary" onClick={() => changePeople(numPeople.get + 1)}>
                                <AddIcon />
                            </IconButton>
                        </CardContent>
                    </Card>
                }
            </Box>
        </ClickAwayListener>
    )
}