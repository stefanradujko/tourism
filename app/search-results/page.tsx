import SearchBar from "../components/search-bar/search-bar"
import Filters from "../components/filters/filters"
import Properties from "../properties/properties"
import Pages from "./pages";
import Sorting from "./sorting";

export default async function SearchResults(props: {
    searchParams?: Promise<{
        sortBy?: string;
        page?: string;
    }>;
}) {
    const searchParams = await props.searchParams;
    const sortBy = searchParams?.sortBy || '';
    const currentPage = Number(searchParams?.page) || 1;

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
                    <Properties sortBy={sortBy} page={currentPage} />
                    <Pages totalPages={10} />
                </div>
                <div className="justify-self-start">
                    <Sorting />
                </div>
            </div>
        </div>
    );
}