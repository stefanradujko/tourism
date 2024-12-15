import SearchBar from "./components/search-bar/search-bar"

export default function Home() {
  return (
    <div className="grid grid-rows-[100px_1fr] mt-10">
      <div className="justify-self-center">
        <SearchBar />
      </div>
      <div>
      </div>
    </div>
  );
}
