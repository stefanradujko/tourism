import SearchBar from "./components/search-bar/search-bar"

export default function Home() {
  return (
    <div className="h-screen grid bg-[url('../public/main.jpeg')] bg-fixed bg-cover">
      <div className="justify-self-center self-center">
        <SearchBar />
      </div>
      <div>
      </div>
    </div>
  );
}
