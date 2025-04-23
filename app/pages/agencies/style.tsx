'use client'

import React, { useEffect, useRef } from 'react'
import NextImage from 'next/image'
import { handleClickOutside } from '@/app/lib/utils'
import RichTextEditor from '@/app/components/ui/rich-text-editor'
import PhoneIcon from '@mui/icons-material/Phone'
import MailIcon from '@mui/icons-material/Mail'
import LanguageIcon from '@mui/icons-material/Language'
import CloseIcon from '@mui/icons-material/Close';
import { Agency } from '@prisma/client'
import { JSONContent } from '@tiptap/react'

export default function Style({ agencies }: { agencies: Agency[] }) {
    const [expandedCard, setExpandedCard] = React.useState<number | null>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const collapseCard = (): void => {
        if (expandedCard != null) {
            setExpandedCard(null)
        }
    }
    const expandCard = (i: number): void => {
        if (expandedCard == null) {
            setExpandedCard(i)
        }
    }

    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setExpandedCard(null))
    }, [])

    return (
        <main className='relative sm:pt-12' ref={dropdownRef}>
            <h1 className='sr-only'>Turističke agencije</h1>
            <section onClick={collapseCard} className={`grid sm:grid-cols-2 xl:grid-cols-3 gap-4 ${expandedCard != null ? 'blur-md' : ''}`} >
                {agencies.map((agency, i) => (
                    <Card key={i} agency={agency} onClick={() => expandCard(i)} />
                ))}
            </section>
            {expandedCard != null &&
                <ExpandedCard agency={agencies[expandedCard]} onClose={collapseCard} />
            }
        </main>
    );
}

function Card({ agency, onClick }: { agency: Agency, onClick: () => void }) {
    return (
        <article
            onClick={onClick}
            className='group cursor-pointer rounded p-4 bg-white border flex flex-col shadow hover:shadow-hover transition-shadow duration-200'
        >
            <Logo agency={agency} />
            <div className='group-hover:translate-x-2 transition-transform duration-200 space-y-1'>
                <h2 className='font-bold text-xl'>
                    {agency.name}
                </h2>
                <div className='text-faint text-sm line-clamp-2 pt-2'>
                    <RichTextEditor content={agency.description as unknown as JSONContent} editable={false} ariaLabel={`Opis agencije ${agency.name}`} />
                </div>
            </div>
        </article>
    )
}

function ExpandedCard({ agency, onClose }: { agency: Agency, onClose: () => void }) {
    return (
        <article className='z-50 w-full h-fit max-w-[95%] sm:max-w-xl max-h-[95%] fixed inset-3 space-y-6 rounded shadow border bg-white p-6 overflow-auto top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 animate-fadeInSlideIn'>
            <CloseButton onClose={onClose} />
            <Logo agency={agency} />
            <h2 className='font-bold text-3xl leading-none'>
                {agency.name}
            </h2>
            <div className='flex flex-wrap gap-6'>
                <Phone agency={agency} />
                <Email agency={agency} />
                <Website agency={agency} />
            </div>
            <RichTextEditor content={agency.description as unknown as JSONContent} editable={false} ariaLabel={`Opis agencije ${agency.name}`} />
        </article>
    )
}

function Logo({ agency }: { agency: Agency }) {
    return (
        <div className='relative h-48'>
            <NextImage
                src={'/' + agency.logoUrl}
                className='object-contain rounded-t p-8'
                alt={agency.name}
                fill={true}
                sizes="(max-width: 640px) 70vw, (max-width: 1280px) 33vw, 20vw"
            />
        </div>
    )
}

function CloseButton({ onClose }: { onClose: () => void }) {
    return (
        <button onClick={onClose} className="absolute top-3 right-3 p-1 rounded-full hover:bg-secondary transition-colors duration-200">
            <CloseIcon />
        </button>
    )
}

function Phone({ agency }: { agency: Agency }) {
    return (
        <div className='flex items-center gap-1'>
            <PhoneIcon aria-hidden='true' />
            <span className='hidden sm:block'>{agency.phone}</span>
            <a href={`tel:${agency.phone}`} className='sm:hidden hover:text-blue-600 hover:underline' aria-label={`Telefon ${agency.name}`}>
                {agency.phone}
            </a>
        </div>
    )
}

function Email({ agency }: { agency: Agency }) {
    return (
        <div className="flex items-center gap-1">
            <MailIcon aria-hidden='true' />
            <a href={`mailto:${agency.email}`} className='hover:text-blue-600 hover:underline' aria-label={`Email ${agency.name}`}>
                {agency.email}
            </a>
        </div>
    )
}

function Website({ agency }: { agency: Agency }) {
    return (
        <div className="flex items-center gap-1">
            <LanguageIcon aria-hidden='true' />
            <a href={agency.website} target='_blank' rel='noopener noreferrer nofollow' className='hover:text-blue-600 hover:underline' aria-label={`Sajt ${agency.name}`}>
                {agency.website}
            </a>
        </div>
    )
}