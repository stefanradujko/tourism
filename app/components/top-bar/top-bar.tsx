import Link from "next/link";
import SearchBar from "../search-bar/search-bar";
import { Suspense } from "react";
import Image from 'next/image'

export default function TopBar() {
    return (
        <div className="relative h-full">
            <div className="group/topbar flex justify-between h-full bg-[url('../public/a.jpg')] bg-fixed shadow-md font-bold text-lg text-white">
                <div className="grid grid-flow-col group-hover/topbar:bg-primary transition-all duration-300 ease-linear">
                    <Link href="/" className="group/button relative w-32 px-10 hover:bg-white transition-all duration-300 ease-in">
                        <span className="absolute bottom-0 left-0 w-0 h-1 bg-primary transition-all duration-1000 group-hover/button:w-full"></span>
                        <Image src="/logo.svg" alt="Logo" className="h-full" />
                    </Link>
                    {/* <div className="group/button relative w-32 flex items-center justify-center hover:bg-white hover:text-primary transition-all duration-300 ease-in">
                        <span className="absolute bottom-0 left-0 w-0 h-1 bg-primary transition-all duration-1000 group-hover/button:w-full"></span>
                        Agencije
                    </div> */}
                </div>
                <div className="grid grid-flow-col group-hover:bg-white transition-all duration-300">
                    {/* <div className="w-32 flex items-center justify-center group-hover:border-y-2 hover:bg-primary border-primary hover:text-white">
                        About
                    </div> */}
                </div>
            </div>
            <div className="absolute top-28 lg:top-20 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50">
                <Suspense>
                    <SearchBar />
                </Suspense>
            </div>
        </div>
    );
}