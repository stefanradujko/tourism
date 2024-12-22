import Link from "next/link";
import { Post } from "../lib/utils";
import { Button, Card, CardActionArea, CardContent, CardMedia, Rating } from "@mui/material";
import dayjs from "dayjs";

export default function Posts({ posts }: { posts: Post[] }) {
    return (
        <ul>
            {posts.map((post) => {
                return <li key={post.id}>
                    <Card sx={{ width: "900px" }} className="mb-3">
                        <CardActionArea href={`properties/${post.id}`}>
                            <div className="grid grid-cols-2">
                                <CardMedia
                                    // component="img"
                                    image={post.imageUrl}
                                />
                                <CardContent className="grid grid-rows-[40px_40px_60px_40px]">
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
                </li>
            })}
        </ul>
    );
}