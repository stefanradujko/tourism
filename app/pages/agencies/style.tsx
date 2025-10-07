'use client'

import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt'
import React, { useEffect, useState } from 'react'
import RichTextEditor from '@/app/components/ui/rich-text-editor'
import CloseIcon from '@mui/icons-material/Close'
import StarIcon from '@mui/icons-material/Star'
import BusinessIcon from '@mui/icons-material/Business'
import { Agency } from '@prisma/client'
import { JSONContent } from '@tiptap/react'
import PageTitle from '@/app/components/ui/page-title'

export default function Style({ agencies }: { agencies: Agency[] }) {
    const [expandedCard, setExpandedCard] = useState<number | null>(null)
    const [isLoaded, setIsLoaded] = useState(false)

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
        setIsLoaded(true)
    }, [])

    return (
        <>
            <main className='relative py-4 sm:py-6 xl:py-14 space-y-8'>
                <PageTitle title='Turističke Agencije' description='Otkrijte najkvalitetnije turističke agencije i započnite svoje putovanje sa poverenjem' />

                <div
                    onClick={collapseCard}
                    className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8'
                >
                    {agencies.map((agency, i) => (
                        <Card
                            key={agency.id || i}
                            agency={agency}
                            index={i}
                            isLoaded={isLoaded}
                            onClick={() => expandCard(i)}
                        />
                    ))}
                    <ComingSoonSection />
                </div>
            </main>
            {expandedCard != null && (
                <ExpandedCard agency={agencies[expandedCard]} onClose={collapseCard} />
            )}
        </>
    )
}

function Card({
    agency,
    index,
    isLoaded,
    onClick
}: {
    agency: Agency,
    index: number,
    isLoaded: boolean,
    onClick: () => void
}) {
    return (
        <article
            onClick={onClick}
            className={`group cursor-pointer rounded bg-white border hover:shadow-hover overflow-hidden transform transition-all duration-500 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
            style={{ transitionDelay: isLoaded ? `${index * 100}ms` : '0ms', }}
        >
            <div className='relative h-48 rounded-t flex items-center justify-center overflow-hidden bg-faint-gradient'>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={agency.logo_url}
                    className='max-w-full max-h-full object-contain p-8 transition-transform duration-500 group-hover:scale-110'
                    alt={`Logo agencije ${agency.name}`}
                />
                <div className='absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500' />
            </div>
            <div className='relative px-6 py-5 space-y-5'>
                <div className='flex items-center gap-4 text-faint font-medium'>
                    <BusinessIcon />
                    <span> Agencija </span>
                </div>

                <h2 className='font-bold text-xl leading-none'>
                    {agency.name}
                </h2>

                <div className='text-faint text-sm line-clamp-3 pt-1.5'>
                    <RichTextEditor
                        content={agency.description as unknown as JSONContent}
                        editable={false}
                        ariaLabel={`Opis agencije ${agency.name}`}
                    />
                </div>
                <div className='border-t' />
                <div className='pb-0.5 flex leading-none items-center justify-end gap-1 text-sm text-faint group-hover:text-primary transition-colors duration-300'>
                    <span>Detaljnije</span>
                    <ArrowRightAltIcon fontSize='small' />
                </div>
            </div>
        </article>
    )
}

function ExpandedCard({ agency, onClose }: { agency: Agency, onClose: () => void }) {
    return (
        <div
            className='fixed inset-0 z-50 p-3 bg-black/50 backdrop-blur-sm'
            onClick={onClose}
        >
            <div className='w-full max-w-2xl rounded overflow-hidden animate-fadeInSlideIn top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 relative '>
                <article
                    className={`p-8 flex flex-col gap-6 overflow-y-auto bg-white max-h-[95vh] sm:max-h-[80vh]`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <CloseButton onClose={onClose} />
                    <div className='h-24 w-32 sm:h-32 sm:w-48 mx-auto p-5 mb-2 rounded bg-white shadow'>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={agency.logo_url}
                            className='h-full w-full object-contain'
                            alt={`Logo agencije ${agency.name}`}
                        />
                    </div>
                    <h2 className='text-3xl font-bold text-center'>
                        {agency.name}
                    </h2>
                    <div className='flex items-center justify-between gap-5 flex-wrap'>
                        <div className='text-lg font-semibold'>
                            O agenciji
                        </div>
                        <div className='flex items-center gap-1'>
                            <StarIcon className='text-yellow-500' />
                            <span className='font-medium text-primary'>
                                Verifikovana Agencija
                            </span>
                        </div>
                    </div>
                    <div className='bg-gray-50 rounded p-6 border border-border-faint'>
                        <RichTextEditor
                            content={agency.description as unknown as JSONContent}
                            editable={false}
                            ariaLabel={`Opis agencije ${agency.name}`}
                        />
                    </div>
                </article>
            </div>
        </div>
    )
}

function CloseButton({ onClose }: { onClose: () => void }) {
    return (
        <button
            onClick={onClose}
            className='absolute top-5 right-5 z-10 p-1.5 rounded-full bg-secondary shadow bg-white hover:bg-secondary transition-colors duration-200'
            aria-label='Zatvori detalje agencije'
        >
            <CloseIcon fontSize='small' />
        </button>
    )
}

function ComingSoonSection() {
    return (
        <div className='mt-8 sm:mt-16 text-center space-y-6 max-w-3xl mx-auto'>
            <h2 className='text-2xl md:text-3xl font-bold'>
                Uskoro stiže još agencija!
            </h2>
            <p className='text-faint text-base'>
                Radimo na tome da proširimo našu mrežu partnera i dovedemo Vam još više kvalitetnih turističkih agencija.
                Pratite nas za najnovije ažuriranja i ne propustite priliku da istražite nova putovanja.
            </p>
        </div >
    )
}
