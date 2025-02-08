import { Post } from "../../lib/utils";
import { Card, CardActionArea, CardContent, CardMedia, Rating } from "@mui/material";
import dayjs from "dayjs";
import Paging from "./paging";

export default function PropertiesStyle({ posts, location, numPeople, startDate, numPages }: { posts: Post[], location: string, numPeople: string, startDate: string, numPages: number }) {
    return (
        <div className="grid grid-rows-[1fr_60px]">
            <div>
                {posts.map((post) => {
                    return <Card key={post.id} className="mb-3 border-t border-stone-300">
                        <CardActionArea href={`/pages/property?id=${post.id}&location=${location}&numPeople=${numPeople}&startDate=${startDate}`}>
                            <div className="grid grid-cols-3">
                                <CardMedia image={"/" + post.imageUrl} />
                                <CardContent className="col-span-2 grid grid-rows-[40px_40px_60px_40px]">
                                    <div className="text-lg font-bold justify-self-center">
                                        {post.name}
                                        <Rating value={post.stars} size="small" readOnly />
                                    </div>
                                    <div className="flex justify-between">
                                        <div>
                                            {post.location}
                                            ·
                                            {post.country}
                                        </div>
                                        <div>
                                            {post.type}
                                        </div>
                                    </div>
                                    <div className="self-center">
                                        <div>
                                            {post.agency}
                                        </div>
                                        <div>
                                            Polasci:
                                            {dayjs(Number(post.minStartDate)).format('DD.MM.YY')} - {dayjs(Number(post.maxStartDate)).format('DD.MM.YY')}
                                        </div>
                                    </div>
                                    <div className="text-lg font-bold justify-self-end self-end">
                                        {post.minPrice}€ - {post.maxPrice}€
                                    </div>
                                </CardContent>
                            </div>
                        </CardActionArea>
                    </Card>
                })}
            </div>
            <div className="justify-self-center">
                <Paging totalPages={numPages} />
            </div>
        </div>
    );
}