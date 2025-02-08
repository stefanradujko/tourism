import TopBar from "../components/top-bar/top-bar";
import BottomBar from "../components/bottom-bar/bottom-bar";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-rows-[1fr_60px]">
      <div className="grid auto-cols-fr grid-flow-col bg-background">
        <div className="hidden md:block">

        </div>
        <div className="col-span-5 xl:col-span-3 bg-white grid grid-rows-[110px_1fr] gap-6">
          <TopBar />
          {children}
        </div>
        <div className="hidden md:block">

        </div>
      </div>
      <div>
        <BottomBar />
      </div>
    </div>
  );
}
