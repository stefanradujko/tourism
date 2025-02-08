import { Property, Room, Tour, Image } from "@/app/lib/utils";
import TourTable from "./tour-table";
import { Divider, Rating } from "@mui/material";
import { LayoutGrid } from "./layout-grid";

const generateColSpan = (): number[] => {
    return [1, 2, 1, 2, 2, 1, 2, 1]
}

export default async function PropertyDetailsStyle({ property, images, tours, rooms }: { property: Property, images: Image[], tours: Tour[], rooms: Room[] }) {
    return (
        <div className="grid gap-6 p-8">
            <div className="text-2xl font-bold flex items-center gap-2 justify-self-center">
                {property.name}
                <Rating value={property.stars} size="medium" readOnly />
            </div>
            <div className="grid grid-flow-col justify-between">
                <div>
                    {property.location}
                    ·
                    {property.country}
                </div>
                <div>
                    {property.agencyName}
                </div>
            </div>
            <div className="justify-self-start">
                {property.type}
            </div>
            <div className="2xl:grid grid-cols-2 gap-14">
                <div>
                    {property.description}
                </div>
                <div className="w-full h-[500px]">
                    <LayoutGrid images={images} colSpan={generateColSpan()} />
                </div>
            </div>
            <Divider />
            <div className="2xl:grid grid-cols-2 gap-14">
                <div className="w-full h-[400px]">
                    Mape
                </div>
                <div>
                    {tours[0].description}
                </div>
            </div>
            <Divider />
            <div>
                <TourTable tours={tours} rooms={rooms} />
            </div>
        </div>
    );
}