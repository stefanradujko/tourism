import AgenciesServer from "@/app/components/agencies/agencies";
import { Suspense } from "react";
import { MultiStepLoader } from "../loader";
import { Card } from "@mui/material";

export default function Agencies() {
    const loadingStates = [
        { text: "Pretraga baze" },
        { text: "Slanje rezultata" },
        { text: "Prikazivanje" },
        { text: "Uspeh!" }
    ]

    return (
        <div className="sm:pt-10">
            <Suspense fallback={
                <div className="w-full">
                    <div className="flex items-center justify-center">
                        <MultiStepLoader loadingStates={loadingStates} loading={true} duration={1000} loop={false} />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                            return <Card key={num} className="border border-stone-300 h-[324px] w-[385px] animate-pulse" />
                        })}
                    </div>
                </div>}>
                <AgenciesServer />
            </Suspense>
        </div>
    );
}