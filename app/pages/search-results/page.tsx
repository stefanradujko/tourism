import Filters from "@/app/components/filters/filters";
import Properties from "@/app/components/properties/properties";
import { SearchParams } from "@/app/lib/utils";
import { Card } from "@mui/material";
import { Suspense } from "react";
import { MultiStepLoader } from "./loader";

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
        <div className="relative flex gap-5 pt-10">
            <div className="sticky top-5 z-30">
                <Suspense>
                    <Filters />
                </Suspense>
            </div>
            <Suspense fallback={
                <div className="w-screen">
                    <div className="flex items-center justify-center">
                        <MultiStepLoader loadingStates={loadingStates} loading={true} duration={1000} loop={false} />
                    </div>
                    <div className="grid">
                        {[1, 2, 3, 4, 5, 6].map((num) => {
                            return <Card key={num} className="relative mb-3 border border-stone-300 h-[220px] animate-pulse" />
                        })}
                    </div>
                </div>}>
                <Properties params={searchParams} />
            </Suspense>
        </div >
    );
}