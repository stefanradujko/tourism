import Link from "next/link";
import { Post } from "../../lib/utils";
import { Button, Card, CardActionArea, CardContent, CardMedia, Rating } from "@mui/material";
import dayjs from "dayjs";
import Pages from "./pages";

export default function Posts({ posts }: { posts: Post[] }) {
    return (
        <div className="grid grid-rows-[1fr_60px]">
            <ul>
                {posts.map((post) => {
                    return <li key={post.id}>
                        <Card className="mb-3">
                            <CardActionArea href={`properties/${post.id}`}>
                                <div className="grid grid-cols-2">
                                    <CardMedia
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
            <div className="justify-self-center">
                <Pages totalPages={10} />
            </div>
        </div>
    );
}