import SearchBar from "../components/search-bar/search-bar"
import Filters from "../components/filters/filters"
import Properties from "../components/properties/properties"
import { SearchParams } from "../lib/utils";

export default async function SearchResults(props: {
    searchParams: Promise<SearchParams> | undefined
}) {
    const searchParams: SearchParams | undefined = await props.searchParams;

    return (
        <div className="grid grid-rows-[140px_1fr] gap-5">
            <div className="bg-stone-600 flex justify-center items-center">
                <SearchBar />
            </div>
            <div className="grid auto-cols-fr grid-flow-col">
                <div className="hidden xl:block">

                </div>
                <div className="col-span-3 flex gap-5">
                    <div className="sticky self-start top-5 z-50">
                        <Filters />
                    </div>
                    <div className="shrink-0 grow">
                        <Properties params={searchParams} />
                    </div>
                </div>
                <div className="hidden md:block ">

                </div>
            </div>
        </div>
    );
}