import Link from "next/link";
import SearchBar from "../search-bar/search-bar";
import { Suspense } from "react";

export default function TopBar() {
    return (
        <div className="relative h-full">
            <div className="group flex justify-between h-full bg-[url('../public/a.jpg')] bg-cover shadow-md font-bold text-lg text-white">
                <div className="grid grid-flow-col group-hover:text-primary group-hover:bg-white transition-all duration-300">
                    <Link href="/" className="w-32 px-10 group-hover:border-y-2 hover:bg-primary border-primary">
                        {/* <Image></Image> */}
                        <img src="/logo.svg" className="h-full" />
                    </Link>
                    <div className="w-32 flex items-center justify-center group-hover:border-y-2 hover:bg-primary border-primary hover:text-white">
                        Agencije
                    </div>
                </div>
                <div className="grid grid-flow-col group-hover:text-primary group-hover:bg-white transition-all duration-300">
                    <div className="w-32 flex items-center justify-center group-hover:border-y-2 hover:bg-primary border-primary hover:text-white">
                        About
                    </div>
                </div>
            </div>
            <div className="absolute top-24 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50">
                <Suspense>
                    <SearchBar />
                </Suspense>
            </div>
        </div>
    );
}