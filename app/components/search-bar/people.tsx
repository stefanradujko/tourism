import { Box, Button, ClickAwayListener, IconButton } from "@mui/material"
import { handleClickAway, openPopover, Variable } from "../../lib/utils"
import React, { useEffect, useState } from "react"
import HailIcon from '@mui/icons-material/Hail';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

export default function People({ numAdults, children }: { numAdults: Variable<number>, children: Variable<number[]> }) {
    const [open, setOpen] = useState<boolean>(false)
    const [numChildren, setNumChildren] = useState<number>(children.get.length)
    const [selectedChildIndex, setSelectedChildIndex] = useState<number>(0)
    const [isOpen, setIsOpen] = useState<boolean>(false)

    const changeNumAdults = (value: number): void => {
        if (value >= 1 && value < 6) {
            numAdults.set(value)
        }
    }

    const changeChildren = (value: number): void => {
        if (value >= 0 && value < 5) {
            setNumChildren(value)

            // Update children ages array
            if (value > children.get.length) {
                // Add new children with default age 0
                const newAges = [...children.get]
                for (let i = children.get.length; i < value; i++) {
                    newAges.push(0)
                }
                children.set(newAges)
            } else if (value < children.get.length) {
                // Remove extra children
                const newAges = children.get.slice(0, value)
                children.set(newAges)
            }
        }
    }

    const handleSelect = (age: number): void => {
        const newAges = [...children.get]
        newAges[selectedChildIndex] = age
        children.set(newAges)
        setIsOpen(false)
    }

    return (
        <ClickAwayListener onClickAway={() => handleClickAway(setOpen)}>
            <Box className="relative h-full">
                <Button className="h-full w-full hover:bg-transparent" disableRipple onClick={() => openPopover(setOpen)}>
                    <div className="mr-1 mt-1 text-neutral-700 text-lg">{numAdults.get + numChildren}</div>
                    <HailIcon />
                </Button>
                {open &&
                    <div className="absolute left-1/2 transform -translate-x-1/2 shadow-md mt-1 z-50 rounded-lg bg-white p-4 border border-stone-200">
                        <div>
                            <div className="flex gap-3 justify-items-center items-center">
                                <div className="w-16">
                                    Odrasli:
                                </div>
                                <IconButton color="primary" onClick={() => changeNumAdults(numAdults.get - 1)}>
                                    <RemoveIcon />
                                </IconButton>
                                <div>
                                    {numAdults.get}
                                </div>
                                <IconButton color="primary" onClick={() => changeNumAdults(numAdults.get + 1)}>
                                    <AddIcon />
                                </IconButton>
                            </div>
                        </div>
                        <div>
                            <div className="flex gap-3 justify-items-center items-center">
                                <div className="w-16">
                                    Deca:
                                </div>
                                <IconButton color="primary" onClick={() => changeChildren(numChildren - 1)}>
                                    <RemoveIcon />
                                </IconButton>
                                <div>
                                    {numChildren}
                                </div>
                                <IconButton color="primary" onClick={() => changeChildren(numChildren + 1)}>
                                    <AddIcon />
                                </IconButton>
                            </div>
                            {numChildren > 0 && (
                                <div className="mt-3">
                                    {Array.from({ length: numChildren }).map((_, index) => (
                                        <div key={index} className="flex items-center mb-2">
                                            <div className="w-20">Dete {index + 1}:</div>
                                            <div className="relative w-24">
                                                <button
                                                    onClick={() => {
                                                        setSelectedChildIndex(index);
                                                        setIsOpen(!isOpen);
                                                    }}
                                                    className="w-full py-2 px-2 bg-white border border-stone-200 rounded-lg 
                                                        hover:border-primary hover:shadow-lg hover:text-primary 
                                                        flex items-center justify-between"
                                                >
                                                    {isOpen && selectedChildIndex === index ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                                                    <span>{children.get[index]} god.</span>
                                                </button>

                                                {isOpen && selectedChildIndex === index && (
                                                    <div className="absolute z-10 w-full mt-1 bg-white border border-stone-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                                                        {Array.from({ length: 15 }, (_, index) => index).map((option: number) => (
                                                            <button
                                                                key={option}
                                                                onClick={() => handleSelect(option)}
                                                                className={`w-full px-2 py-2 flex items-center justify-center hover:bg-gray-50 
                                                                    first:rounded-t-lg last:rounded-b-lg
                                                                    ${children.get[selectedChildIndex] === option ? 'bg-pink-50 hover:bg-pink-100' : ''}`}
                                                            >
                                                                {option}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                }
            </Box>
        </ClickAwayListener>
    )
}