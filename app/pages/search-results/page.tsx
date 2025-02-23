import Filters from "@/app/components/filters/filters";
import Properties from "@/app/components/properties/properties";
import { SearchParams } from "@/app/lib/utils";
import { Card } from "@mui/material";
import { Suspense } from "react";
import { MultiStepLoader } from "../loader";

export default async function SearchResults(props: {
    searchParams: Promise<SearchParams> | undefined
}) {
    const searchParams: SearchParams | undefined = await props.searchParams;
    const loadingStates = [
        { text: "Pretraga baze" },
        { text: "Slanje rezultata" },
        { text: "Prikazivanje" },
        { text: "Uspeh!" }
    ]

    return (
        <div className="sm:flex sm:gap-5 sm:pt-10">
            <div className="block">
                <div className="fixed sm:sticky z-30 bottom-0 left-0">
                    <Suspense>
                        <Filters />
                    </Suspense>
                </div>
            </div>
            <Suspense fallback={
                <div className="w-full">
                    <div className="flex items-center justify-center">
                        <MultiStepLoader loadingStates={loadingStates} loading={true} duration={1000} loop={false} />
                    </div>
                    <div className="grid">
                        {[1, 2, 3, 4, 5, 6].map((num) => {
                            return <Card key={num} className="mb-3 border border-stone-300 h-[220px] animate-pulse" />
                        })}
                    </div>
                </div>}>
                <Properties params={searchParams} />
            </Suspense>
        </div >
    );
}