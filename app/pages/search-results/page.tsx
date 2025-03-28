import Filters from "@/app/components/filters/filters";
import Properties from "@/app/api/properties/properties";
import { SearchParams } from "@/app/lib/utils";
import { Card } from "@mui/material";
import { Suspense } from "react";

export default async function SearchResults(props: {
    searchParams: Promise<SearchParams> | undefined
}) {
    const searchParams: SearchParams | undefined = await props.searchParams;

    return (
        <div className="sm:flex sm:gap-5 sm:pt-16 md:pt-10">
            <div className="block">
                <div className="fixed sm:sticky z-30 bottom-0 left-0">
                    <Suspense>
                        <Filters />
                    </Suspense>
                </div>
            </div>
            <Suspense fallback={
                <div className="w-full grid place-items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-800" />
                </div>}>
                <Properties params={searchParams} />
            </Suspense>
        </div >
    );
}