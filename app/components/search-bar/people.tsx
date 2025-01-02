import { Box, Button, Card, CardContent, ClickAwayListener, IconButton, Typography } from "@mui/material"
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
                <Button className="h-full hover:bg-inherit" onClick={() => openPopover(setOpen)}>
                    <div className="mr-1 text-gray-700 text-lg">{numPeople.get}</div>
                    <HailIcon sx={{ color: "rgb(145, 28, 150)" }} />
                </Button>
                {open &&
                    <Card className="absolute -left-24 mt-1 z-50 shadow-md" variant="outlined">
                        <CardContent className="grid grid-cols-[120px_40px_40px_40px] justify-items-center place-items-center">
                            <div className="justify-self-start">
                                Broj Osoba:
                            </div>
                            <div className="">
                                <IconButton color="primary" onClick={() => changePeople(numPeople.get - 1)}>
                                    <RemoveIcon />
                                </IconButton>
                            </div>
                            <div className="">
                                {numPeople.get}
                            </div>
                            <div className="">
                                <IconButton color="primary" onClick={() => changePeople(numPeople.get + 1)}>
                                    <AddIcon />
                                </IconButton>
                            </div>
                        </CardContent>
                    </Card>
                }
            </Box>
        </ClickAwayListener>
    )
}