import { PropertyPost } from "../../lib/utils";
import { Card, CardActionArea, CardContent, CardMedia, Rating } from "@mui/material";
import dayjs from "dayjs";
import Paging from "./paging";

export default function PropertiesStyle({ posts, location, numPeople, startDate, numPages }: { posts: PropertyPost[], location: string, numPeople: string, startDate: string, numPages: number }) {

    return (
        <div className="grid grid-rows-[1fr_60px] w-full">
            <div>
                {posts.map((post) => {
                    return <Card key={post.id} className="mb-3 border-t border-stone-300">
                        <CardActionArea href={`/pages/property?id=${post.id}&location=${location}&numPeople=${numPeople}&startDate=${startDate}`}>
                            <div className="grid grid-cols-3">
                                <CardMedia image={"/" + post.imageUrl} />
                                <CardContent className="col-span-2 grid h-44">
                                    <div className="flex items-baseline gap-1 text-xl font-bold justify-self-center">
                                        {post.name}
                                        <Rating value={post.stars} size="small" readOnly />
                                    </div>
                                    <div className="grid items-baseline">
                                        <div className="grid gap-4 grid-flow-col justify-between">
                                            <div className="text-indigo-700 font-semibold">
                                                {post.location}
                                                ·
                                                {post.country}
                                            </div>
                                            <div>
                                                {post.type}
                                            </div>
                                        </div>
                                        <div className="grid gap-4 grid-flow-col justify-between">
                                            <div>
                                                <img src={'/' + post.agencyLogoUrl} className="h-8" />
                                            </div>
                                            <div className="flex flex-wrap text-sm text-green-700 font-semibold">
                                                {post.restaurant && "Restoran, "}
                                                {post.gym && "Teretana, "}
                                                {post.parking && "Parking, "}
                                                {post.spa && "Spa centar"}
                                            </div>
                                        </div>
                                        <div className="grid gap-4 grid-flow-col justify-between items-center">
                                            <div className="flex gap-1 flex-wrap">
                                                <div className="font-semibold">
                                                    Polasci:
                                                </div>
                                                {dayjs(Number(post.minStartDate)).format('DD.MM.YY')} - {dayjs(Number(post.maxStartDate)).format('DD.MM.YY')}
                                            </div>
                                            <div className="grid gap-1">
                                                <div className="flex text-lg font-bold self-end gap-1">
                                                    <div className="">{post.minPrice}€ </div>
                                                    -
                                                    <div className="">{post.maxPrice}€ </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </div>
                        </CardActionArea>
                    </Card>
                })}
            </div >
            <div className="justify-self-center">
                <Paging totalPages={numPages} />
            </div>
        </div >
    );
}