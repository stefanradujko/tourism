import { PropertyPost } from "../../lib/utils";
import { CardContent, CardMedia, Link, Rating } from "@mui/material";
import dayjs from "dayjs";
import Paging from "./paging";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import NextImage from "next/image";

export default function PropertiesStyle({ posts, location, numPeople, startDate, numPages }: { posts: PropertyPost[], location: string, numPeople: string, startDate: string, numPages: number }) {
    return (
        <div className="grid grid-rows-[1fr_60px] w-full">
            <div className="space-y-4">
                {posts.map((post, i) => (
                    <div key={i}
                        className="hover:shadow-lg transition-all duration-200 bg-white active:transform active:translate-y-1 rounded-lg shadow border border-stone-200"
                    >
                        <Link href={`/pages/property?id=${post.id}&location=${location}&numPeople=${numPeople}&startDate=${startDate}`} underline="none">
                            <div className="grid md:grid-cols-3">
                                <CardMedia
                                    image={"/" + post.imageUrl}
                                    className="h-40 md:h-full object-cover rounded-t-lg md:rounded-tr-none md:rounded-l-lg"
                                />
                                <CardContent className="md:col-span-2 p-6">
                                    <div className="flex flex-col gap-2">
                                        {/* Header Section - Fixed Rating Alignment */}
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="text-2xl font-bold text-gray-800">
                                                {post.name}
                                            </div>
                                            <div className="flex items-center mt-1">
                                                <Rating
                                                    value={post.stars}
                                                    readOnly
                                                />
                                            </div>
                                        </div>

                                        {/* Location, Type & Agency Logo Section */}
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex flex-wrap gap-2">
                                                <div className="text-indigo-600 font-medium flex items-center gap-1">
                                                    <LocationOnIcon fontSize="small" />
                                                    {post.location} · {post.country}
                                                </div>
                                                <span className="px-3 py-1 bg-gray-100 rounded-full text-gray-700 text-sm">
                                                    {post.type}
                                                </span>
                                            </div>
                                            <div>
                                                <NextImage
                                                    className="h-8 object-contain"
                                                    src={'/' + post.agencyLogoUrl}
                                                    alt="Agency logo"
                                                    width={30}
                                                    height={30}
                                                />
                                            </div>
                                        </div>

                                        {/* Amenities Section */}
                                        <div className="flex flex-wrap gap-2 text-green-600 text-sm">
                                            {post.restaurant && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Restoran</span>
                                            )}
                                            {post.gym && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Teretana</span>
                                            )}
                                            {post.parking && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Parking</span>
                                            )}
                                            {post.spa && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Spa centar</span>
                                            )}
                                        </div>

                                        {/* Footer Section */}
                                        <div className="flex flex-wrap gap-1 items-center justify-between pt-2 border-t border-gray-100">
                                            <div className="text-gray-700">
                                                <span className="font-medium">Polasci: </span>
                                                <span>{dayjs(Number(post.minStartDate)).format('DD.MM.YY')} - {dayjs(Number(post.maxStartDate)).format('DD.MM.YY')}</span>
                                            </div>
                                            <div className="text-xl font-bold text-indigo-600">
                                                {post.minPrice}€ - {post.maxPrice}€
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>
            <div className="justify-self-center">
                <Paging totalPages={numPages} />
            </div>
        </div>
    );
}