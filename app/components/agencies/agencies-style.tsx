"use client"

import { Agency } from "@/app/lib/utils";
import { BentoGrid, BentoGridItem } from "./bento-grid";
import React from "react";

export default function AgenciesStyle({ agencies }: { agencies: Agency[] }) {
    const [expandedCard, setExpandedCard] = React.useState<number | null>(null)

    const collapseCard = (): void => {
        if (expandedCard != null)
            setExpandedCard(null)
    }
    const expandCard = (i: number): void => {
        if (expandedCard == null)
            setExpandedCard(i)
    }

    return (
        <div className="relative">
            <BentoGrid onClick={collapseCard} className={`w-full ${expandedCard == null ? "" : "blur-md"}`}>
                {agencies.map((agency, i) => (
                    <BentoGridItem
                        key={i}
                        onClick={() => expandCard(i)}
                        title={agency.name}
                        description={agency.description.substring(0, 100) + "..."}
                        header={<img src={"/" + agency.logoUrl} className="h-full w-full object-fill" />}
                        className={"border border-stone-300 cursor-pointer"}
                    />
                ))}
            </BentoGrid>
            {expandedCard != null && <div className="w-[90%] max-w-xl h-fit max-h-[95%] sm:max-h-[80%] fixed inset-3 sm:top-32 overflow-auto rounded-3xl bg-white p-6 left-1/2 -translate-x-1/2 transition-all duration-500 ease-out opacity-20 transform translate-y-4 animate-fadeInSlideIn">
                <div className="absolute top-3 right-4" onClick={() => setExpandedCard(null)}>
                    X
                </div>
                <img className="object-fill w-full h-60 rounded-t-3xl"
                    src={"/" + agencies[expandedCard].logoUrl} />
                <div className="">
                    <div className="font-bold text-xl">{agencies[expandedCard].name}</div>
                    <div>{agencies[expandedCard].phone}</div>
                    <div>{agencies[expandedCard].email}</div>
                    <div>{agencies[expandedCard].website}</div>
                    <div>{agencies[expandedCard].description}</div>
                </div>
            </div>}
        </div >
    );
}