import Filters from "@/app/components/filters/filters";
import Properties from "@/app/components/properties/properties";
import { SearchParams } from "@/app/lib/utils";
import { Card } from "@mui/material";
import { Suspense } from "react";

export default async function SearchResults(props: {
    searchParams: Promise<SearchParams> | undefined
}) {
    const searchParams: SearchParams | undefined = await props.searchParams;

    return (
        <div className="relative flex gap-5 mt-6">
            <div className="sticky top-5 z-30">
                <Suspense>
                    <Filters />
                </Suspense>
            </div>
            <div className="shrink-0 grow">
                <Suspense fallback={
                    <div className="grid">
                        {[1, 2, 3, 4, 5, 6].map((num) => {
                            return <Card key={num} className="mb-3 border border-stone-300 h-[220px]"></Card>
                        })}
                    </div>} >
                    <Properties params={searchParams} />
                </Suspense>
            </div>
        </div >
    );
}