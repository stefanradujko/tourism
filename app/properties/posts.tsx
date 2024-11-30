import Link from "next/link";
import { Post } from "../lib/utils";
import { Button } from "@mui/material";

export default function Posts({ posts }: { posts: Post[] }) {
    return (
        <ul>
            {posts.map((post) => {
                return <li key={post.id}>
                    <div>
                        Name:
                        {post.name}
                    </div>
                    <div>
                        Location:
                        {post.location}
                    </div>
                    <div>
                        Min Price:
                        {post.minPrice}
                    </div>
                    <div>
                        Max Price:
                        {post.maxPrice}
                    </div>
                    <div>
                        Stars:
                        {post.stars}
                    </div>
                    <Link href={`properties/${post.id}`}>
                        <Button variant="outlined">
                            link
                        </Button>
                    </Link>
                </li>
            })}
        </ul>
    );
}