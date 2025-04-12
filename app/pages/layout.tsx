import TopBar from "../components/top-bar/top-bar";
import BottomBar from "../components/bottom-bar/bottom-bar";
import { Suspense } from "react";
import Loading from "../components/ui/loading";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-rows-[100px_auto_auto]">
      <TopBar />
      <div className="grid auto-cols-fr grid-flow-col bg-stone-100 min-h-screen transition-colors duration-500 ease-in-out p-3 lg:p-0">
        <div className="hidden lg:block">

        </div>
        <div className="col-span-8 2xl:col-span-4">
          <Suspense fallback={<Loading />}>
            {children}
          </Suspense>
        </div>
        <div className="hidden lg:block">

        </div>
      </div>
      <BottomBar />
    </div>
  );
}
