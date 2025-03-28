import { DashboardPost } from "@/app/lib/utils";
import Link from "next/link";
import NextImage from "next/image";
import { Rating } from "@mui/material";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import Paging from "@/app/api/properties/paging";
import Button from "@/app/components/ui/button";

export default function DashboardStyle({ numPages, posts }: { numPages: number, posts: DashboardPost[] }) {
    return (
        <div className="grid grid-rows-[1fr_60px] w-full mt-10">
            <div>
                <Link href="/pages/dashboard/new" className="flex justify-end">
                    <Button>
                        Dodaj objekat
                    </Button>
                </Link>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 mx-auto">
                    {posts.map((post, i) => (
                        <div key={i}
                            className="hover:shadow-lg transition-all duration-200 bg-white rounded-lg shadow border border-stone-200"
                        >
                            <div className="grid">
                                <div className="h-40">
                                    <NextImage
                                        src={"/" + post.imageUrl}
                                        alt={post.name}
                                        width={200}
                                        height={200}
                                        className="w-full h-full object-cover rounded-t-lg"
                                    />
                                </div>
                                <div className="p-3">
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
                                        {/* <div className="flex items-center justify-between gap-3"> */}
                                        <div className="flex flex-wrap gap-2">
                                            <div className="text-indigo-600 font-medium flex items-center gap-1">
                                                <LocationOnIcon fontSize="small" />
                                                {post.location} · {post.country}
                                            </div>
                                            <span className="px-3 py-1 bg-gray-100 rounded-full text-gray-700 text-sm">
                                                {post.type == "HOTEL" ? "Hotel" : post.type == "APARTMENT" ? "Apartman" : "Brod"}
                                            </span>
                                        </div>
                                        {/* <div>
                                                <NextImage
                                                    className="h-8 object-contain"
                                                    src={'/' + post.agencyLogoUrl}
                                                    alt="Agency logo"
                                                    width={40}
                                                    height={25}
                                                />
                                            </div> */}
                                        {/* </div> */}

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
                                        <div className="pt-2 sm:pt-1 border-t border-gray-100 flex items-center justify-end">
                                            <Link href={`/pages/dashboard/${post.id}`} className="bg-primary text-white px-4 py-3 rounded-lg font-medium hover:bg-pink-700 transition-transform duration-100 ease-linear hover:scale-105 active:scale-100" >
                                                Izmeni
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="justify-self-center">
                <Paging totalPages={numPages} />
            </div>
        </div>
    );
}