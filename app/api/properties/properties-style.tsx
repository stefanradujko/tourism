import { PropertyPost } from "../../lib/utils";
import { Link, Rating } from "@mui/material";
import dayjs from "dayjs";
import Paging from "./paging";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import NextImage from "next/image";

export default function PropertiesStyle({ posts, offer, location, numAdults, children, startDate, numPages }: { posts: PropertyPost[], offer: string, location: string, numAdults: string, children: string | undefined, startDate: string, numPages: number }) {
    return (
        <div className="grid grid-rows-[1fr_60px] w-full">
            <div className="relative space-y-4">
                {posts.map((post, i) => (
                    <div key={i}
                        className="hover:shadow-lg transition-all duration-200 bg-white active:transform active:translate-y-1 rounded-lg shadow border border-stone-200"
                    >
                        {post.discount && (
                            <div className="absolute left-0 top-3 rounded-r-lg font-medium bg-primary text-white px-2 py-1 text-lg z-20">
                                Popust {Math.round(post.discount * 100)}%
                            </div>
                        )}
                        <Link
                            href={`/pages/property?id=${post.id}&offer=${offer}&startDate=${startDate}&numAdults=${numAdults}&children=${children || ''}&location=${location}`}
                            underline="none"
                        >
                            <div className="grid md:grid-cols-3">
                                <div className="relative h-40 md:h-full">
                                    <NextImage
                                        src={"/" + post.imageUrl}
                                        alt={post.name}
                                        width={200}
                                        height={200}
                                        className="absolute inset-0 w-full h-full object-cover rounded-t-lg md:rounded-tr-none md:rounded-l-lg"
                                    />
                                </div>
                                <div className="md:col-span-2 p-3">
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
                                                    {post.type == "HOTEL" ? "Hotel" : post.type == "APARTMENT" ? "Apartman" : "Brod"}
                                                </span>
                                            </div>
                                            <div>
                                                <NextImage
                                                    className="h-8 object-contain"
                                                    src={'/' + post.agencyLogoUrl}
                                                    alt="Agency logo"
                                                    width={40}
                                                    height={25}
                                                />
                                            </div>
                                        </div>

                                        {/* Amenities Section */}
                                        <div className="flex flex-wrap gap-2 text-green-600 text-sm">
                                            {post.parking && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Parking</span>
                                            )}
                                            {post.pool && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Bazen</span>
                                            )}
                                            {post.beach && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Sopstena Plaža</span>
                                            )}
                                            {post.skiTrack && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Na Stazi</span>
                                            )}
                                            {post.restaurant && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Restoran</span>
                                            )}
                                            {post.bar && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Bar</span>
                                            )}
                                            {post.gym && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Teretana</span>
                                            )}
                                            {post.spa && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Spa Centar</span>
                                            )}
                                            {post.wifi && (
                                                <span className="px-3 py-1 bg-green-50 rounded-full">Wifi</span>
                                            )}
                                        </div>

                                        {/* Footer Section */}
                                        <div className="flex flex-wrap gap-1 items-center justify-between pt-2 sm:pt-1 border-t border-gray-100 text-gray-700">
                                            <div>
                                                <span className="font-medium">Polasci: </span>
                                                <span>{dayjs(Number(post.minStartDate)).format('DD.MM.YY')} - {dayjs(Number(post.maxStartDate)).format('DD.MM.YY')}</span>
                                            </div>
                                            <div className="flex items-baseline gap-2">
                                                <div className="font-medium">od</div>
                                                <div className="text-2xl font-bold text-primary">{post.minPrice}€</div>
                                                {post.discount && (
                                                    <div className="line-through text-gray-500 font-medium text-lg self-start">
                                                        {post.minPrice / (1 - post.discount)}€
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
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