"use client"

import { Agency } from "@/app/lib/utils";
import { BentoGrid, BentoGridItem } from "./bento-grid";
import React, { useEffect, useRef } from "react";
import PhoneIcon from '@mui/icons-material/Phone';
import MailIcon from '@mui/icons-material/Mail';
import LanguageIcon from '@mui/icons-material/Language';
import NextImage from "next/image";

export default function AgenciesStyle({ agencies }: { agencies: Agency[] }) {
    const [expandedCard, setExpandedCard] = React.useState<number | null>(null)
    const dropdownRef = useRef<HTMLDivElement>(null);

    const collapseCard = (): void => {
        if (expandedCard != null)
            setExpandedCard(null)
    }
    const expandCard = (i: number): void => {
        if (expandedCard == null)
            setExpandedCard(i)
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setExpandedCard(null)
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    agencies[0].email = "asfasfafsasfafsasfasf"
    agencies[0].website = "aaaaaaaaaaasfasfafsasfafsasfasf"

    return (
        <div className="relative" ref={dropdownRef}>
            <BentoGrid onClick={collapseCard} className={`w-full ${expandedCard == null ? "" : "blur-md"}`}>
                {agencies.map((agency, i) => (
                    <BentoGridItem
                        key={i}
                        onClick={() => expandCard(i)}
                        title={agency.name}
                        description={agency.description.substring(0, 100) + "..."}
                        header={<NextImage
                            src={"/" + agency.logoUrl}
                            className="h-full w-full object-fill rounded-t-lg"
                            alt={agency.name}
                            width={100}
                            height={50}
                        />}
                        className={"border border-stone-300 cursor-pointer"}
                    />
                ))}
            </BentoGrid>
            {expandedCard != null && <div className="w-[90%] max-w-xl h-fit max-h-[95%] sm:max-h-[80%] fixed top-4 sm:top-32 overflow-auto rounded-xl bg-white p-6 left-1/2 -translate-x-1/2 animate-fadeInSlideIn text-gray-700 grid gap-5">
                <button
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setExpandedCard(null)}
                >
                    <div className="text-lg">✕</div>
                </button>
                <NextImage className="object-fill w-full h-32 sm:h-48 rounded-t-lg"
                    src={"/" + agencies[expandedCard].logoUrl}
                    alt={agencies[expandedCard].name}
                    width={200}
                    height={100}
                />
                <div className="font-bold text-3xl"> {agencies[expandedCard].name} </div>
                <div className="flex gap-5 flex-wrap">
                    <div className="flex items-center gap-1">
                        <PhoneIcon />
                        <div className="hidden sm:block">{agencies[expandedCard].phone}</div>
                        <a href={`tel:${agencies[expandedCard].phone}`} className="sm:hidden hover:text-blue-600">
                            {agencies[expandedCard].phone}
                        </a>
                    </div>
                    <div className="flex items-center gap-1">
                        <MailIcon />
                        <a href={`mailto:${agencies[expandedCard].email}`} className="hover:text-blue-600">
                            {agencies[expandedCard].email}
                        </a>
                    </div>
                    <div className="flex items-center gap-1">
                        <LanguageIcon />
                        <a href={agencies[expandedCard].website} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-blue-600">
                            {agencies[expandedCard].website}
                        </a>
                    </div>
                </div>
                <div className="leading-relaxed">
                    {agencies[expandedCard].description}
                </div>
            </div>}
        </div>
    );
}