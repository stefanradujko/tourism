'use client'

import React from 'react'
import NextImage from 'next/image'
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft'
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight'
import { ImageBasics } from '@/app/lib/utils'

export default function ImageSlider({
    images,
    maxThumbnails = 5,
}: {
    images: ImageBasics[],
    maxThumbnails?: number,
}) {
    const [currentIndex, setCurrentIndex] = React.useState<number>(0)
    const [thumbnailStartIndex, setThumbnailStartIndex] = React.useState<number>(0)
    const [slideDirection, setSlideDirection] = React.useState<'left' | 'right' | undefined>(undefined)
    const visibleThumbnails = images.length > maxThumbnails ? maxThumbnails : images.length

    const handlePrev = () => {
        setSlideDirection('right')
        const newIndex: number = currentIndex == 0 ? images.length - 1 : currentIndex - 1
        setCurrentIndex(newIndex)

        if (newIndex < thumbnailStartIndex) {
            setThumbnailStartIndex(newIndex)
        } else if (newIndex == images.length - 1) {
            setThumbnailStartIndex(images.length - visibleThumbnails)
        }
    }

    const handleNext = () => {
        setSlideDirection('left')
        const newIndex: number = currentIndex == images.length - 1 ? 0 : currentIndex + 1
        setCurrentIndex(newIndex)

        if (newIndex >= thumbnailStartIndex + visibleThumbnails) {
            setThumbnailStartIndex(newIndex - visibleThumbnails + 1)
        } else if (newIndex == 0) {
            setThumbnailStartIndex(0)
        }
    }

    const handleThumbnailClick = (index: number) => {
        setSlideDirection(index > currentIndex ? 'left' : 'right')
        setCurrentIndex(index)
    }

    return (
        <div className='space-y-3' role='region' aria-label='Galerija slika objekta'>
            <div className='relative rounded bg-secondary overflow-hidden'>
                <CurrentImage currentIndex={currentIndex} images={images} slideDirection={slideDirection} />
                <ArrowButton direction='left' onClick={handlePrev} />
                <ArrowButton direction='right' onClick={handleNext} />
            </div>
            <div
                className='relative rounded overflow-hidden grid gap-1'
                style={{ gridTemplateColumns: `repeat(${visibleThumbnails}, minmax(0, 1fr))` }}
            >
                <ThumbnailBorder currentIndex={currentIndex} thumbnailStartIndex={thumbnailStartIndex} visibleThumbnails={visibleThumbnails} />
                {images.slice(thumbnailStartIndex, thumbnailStartIndex + visibleThumbnails).map((image, index) => (
                    <Thumbnail key={thumbnailStartIndex + index} image={image} onClick={() => handleThumbnailClick(thumbnailStartIndex + index)} />
                ))}
            </div>
        </div>
    )
}

function CurrentImage({ currentIndex, images, slideDirection }: { currentIndex: number, images: ImageBasics[], slideDirection: 'left' | 'right' | undefined }) {
    return (
        <div className='relative w-full h-64 md:h-80'>
            <NextImage
                key={currentIndex}
                src={'/' + images[currentIndex].image_url}
                alt='Trenutna slika objekta'
                fill={true}
                sizes='(max-width: 1024px) 80vw, (max-width: 1536px) 33vw, 20vw'
                className={`object-contain transition-all duration-500 ease-out ${slideDirection == 'left' ? 'animate-slide-left' : slideDirection == 'right' ? 'animate-slide-right' : ''}`}
            />
        </div>
    )
}

function ArrowButton({ direction, onClick }: { direction: 'left' | 'right', onClick: () => void }) {
    return (
        <button onClick={onClick} className={`absolute top-1/2 -translate-y-1/2 bg-white shadow bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full ${direction == 'left' ? 'left-0 ml-1' : 'right-0 mr-1'}`}>
            {direction == 'left' ? <KeyboardArrowLeftIcon /> : <KeyboardArrowRightIcon />}
        </button>
    )
}

function Thumbnail({ image, onClick }: { image: ImageBasics, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className='h-16 sm:h-20 xl:h-24 overflow-hidden'
        >
            <NextImage
                src={'/' + image.image_url}
                alt='Izaberite sliku objekta'
                className='w-full h-full object-cover'
                width={70}
                height={50}
            />
        </button>
    )
}

function ThumbnailBorder({ currentIndex, thumbnailStartIndex, visibleThumbnails }: { currentIndex: number, thumbnailStartIndex: number, visibleThumbnails: number }) {
    return (
        <div
            className={`absolute h-16 sm:h-20 xl:h-24 border-4 border-foreground transition-transform duration-300 ease-in-out
                         ${currentIndex == thumbnailStartIndex ? 'rounded-l' : currentIndex == thumbnailStartIndex + visibleThumbnails - 1 ? 'rounded-r' : ''}`}
            style={{
                transform: `translateX(${(currentIndex - thumbnailStartIndex) * 100}%)`,
                width: `${100 / visibleThumbnails}%`
            }}
            aria-hidden="true"
        />
    )
}
