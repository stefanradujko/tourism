import { Variable } from "../../lib/utils";
import { Box, Rating } from "@mui/material";

const starLabels: { [index: number]: string } = {
    1: "1+",
    2: "2+",
    3: "3+",
    4: "4+",
    5: "5",
}

export default function NumStars({ numStars }: { numStars: Variable<number> }) {
    const handleSubmit = (stars: number | null): void => {
        numStars.set(stars != null ? stars : 0)
    }

    return (
        <div className="pt-2 pb-2 flex justify-center ">
            <Rating
                value={numStars.get}
                onChange={(_event, value: number | null) => handleSubmit(value)}
            />
            <Box className="ml-4">{starLabels[numStars.get]}</Box>
        </div>
    );
}
