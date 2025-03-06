import Link from "next/link";
import SearchBar from "../search-bar/search-bar";
import { Suspense } from "react";
import NextImage from "next/image";

export default function TopBar() {
    return (
        <div className="relative h-full">
            <div className="group/topbar flex justify-between h-full bg-[url('../public/a.jpg')] bg-fixed shadow-md font-bold text-lg text-white">
                <div className="grid grid-cols-2 w-screen sm:w-64 group-hover/topbar:bg-primary transition-all duration-300 ease-linear">
                    <Link href="/" className="group/button relative flex justify-center items-center hover:bg-white transition-all duration-300 ease-in">
                        <span className="absolute bottom-0 left-0 w-0 h-1 bg-primary transition-all duration-1000 group-hover/button:w-full"></span>
                        <NextImage src="/logo.svg" alt="Logo" className="h-12" width={50} height={50} />
                    </Link>
                    <Link href="/pages/agencies" className="group/button relative flex justify-center items-center text-xl hover:bg-white hover:text-primary transition-all duration-300 ease-in">
                        <span className="absolute bottom-0 left-0 w-0 h-1 bg-primary transition-all duration-1000 group-hover/button:w-full"></span>
                        Agencije
                    </Link>
                </div>
                {/* <div className="grid grid-flow-col group-hover:bg-white transition-all duration-300">
                    <div className="w-32 flex items-center justify-center group-hover:border-y-2 hover:bg-primary border-primary hover:text-white">
                        Login 
                    </div>
                </div> */}
            </div>
            <div className="hidden sm:block absolute top-24 lg:top-20 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50">
                <Suspense>
                    <SearchBar />
                </Suspense>
            </div>
        </div>
    );
}