import { Suspense } from "react";
import SearchBar from "./components/search-bar/search-bar"
import { BackgroundBeamsWithCollision } from "./beams";
import { SparklesCore } from "./sparkels";

export default function Home() {
  return (
    <BackgroundBeamsWithCollision className="relative h-screen grid bg-[url('../public/home1.jpg')] bg-fixed bg-cover">
      <SparklesCore
        background="transparent"
        minSize={0.5}
        maxSize={1}
        particleDensity={60}
        className="w-full h-full absolute"
        particleColor="#FFFFFF"
      />
      <div className="justify-self-center self-center z-20">
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>
    </BackgroundBeamsWithCollision >
  );
}
