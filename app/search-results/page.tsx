import SearchBar from "../components/search-bar/search-bar"
import Filters from "../components/filters/filters"
import Properties from "../properties/properties"
import Pages from "./pages";
import Sorting from "./sorting";
import { SearchParams } from "../lib/utils";

export default async function SearchResults(props: {
    searchParams: Promise<SearchParams> | undefined
}) {
    const searchParams = await props.searchParams;

    return (
        <div className="grid grid-rows-[100px_1fr] mt-5">
            <div className="justify-self-center">
                <SearchBar />
            </div>
            <div className="grid grid-cols-[500px_1fr_500px]">
                <div className="justify-self-center">
                    <Filters />
                </div>
                <div className="justify-self-center">
                    <Properties params={searchParams} />
                    <Pages totalPages={10} />
                </div>
                <div className="justify-self-start">
                    <Sorting />
                </div>
            </div>
        </div>
    );
}