'use client'

import React, { useEffect, useRef, useState } from 'react'
import NextImage from 'next/image'
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft'
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight'
import { ImageBasics } from '@/app/lib/utils'

// Custom hook to get maxThumbnails based on screen size
function useResponsiveMaxThumbnails(defaultMax: number) {
    const [max, setMax] = useState(defaultMax)
    useEffect(() => {
        function handleResize() {
            if (window.innerWidth < 640) {
                setMax(4)
            } else {
                setMax(defaultMax)
            }
        }
        handleResize()
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [defaultMax])
    return max
}

export default function ImageSlider({
    images,
    maxThumbnails = 5,
}: {
    images: ImageBasics[],
    maxThumbnails?: number,
}) {
    const [currentIndex, setCurrentIndex] = useState<number>(0)
    const [thumbnailStartIndex, setThumbnailStartIndex] = useState<number>(0)
    const slideDirectionRef = useRef<'left' | 'right' | undefined>(undefined)
    const effectiveMaxThumbnails = useResponsiveMaxThumbnails(maxThumbnails)
    const visibleThumbnails = images.length > effectiveMaxThumbnails ? effectiveMaxThumbnails : images.length

    const handlePrev = () => {
        slideDirectionRef.current = 'right'
        const newIndex: number = currentIndex == 0 ? images.length - 1 : currentIndex - 1
        setCurrentIndex(newIndex)

        if (newIndex < thumbnailStartIndex) {
            setThumbnailStartIndex(newIndex)
        } else if (newIndex == images.length - 1) {
            setThumbnailStartIndex(images.length - visibleThumbnails)
        }
    }

    const handleNext = () => {
        slideDirectionRef.current = 'left'
        const newIndex: number = currentIndex == images.length - 1 ? 0 : currentIndex + 1
        setCurrentIndex(newIndex)

        if (newIndex >= thumbnailStartIndex + visibleThumbnails) {
            setThumbnailStartIndex(newIndex - visibleThumbnails + 1)
        } else if (newIndex == 0) {
            setThumbnailStartIndex(0)
        }
    }

    const handleThumbnailClick = (index: number) => {
        slideDirectionRef.current = index > currentIndex ? 'left' : 'right'
        setCurrentIndex(index)
    }

    return (
        <div className='space-y-3' role='region' aria-label='Galerija slika objekta'>
            <div className='relative rounded sm:bg-secondary overflow-hidden'>
                <CurrentImage currentIndex={currentIndex} images={images} slideDirection={slideDirectionRef.current} />
                <ArrowButton direction='left' onClick={handlePrev} />
                <ArrowButton direction='right' onClick={handleNext} />
            </div>
            <div
                className='relative rounded overflow-hidden grid gap-1'
                style={{ gridTemplateColumns: `repeat(${visibleThumbnails}, minmax(0, 1fr))` }}
            >
                {images.slice(thumbnailStartIndex, thumbnailStartIndex + visibleThumbnails).map((image, index) => (
                    <Thumbnail
                        key={thumbnailStartIndex + index}
                        image={image}
                        onClick={() => handleThumbnailClick(thumbnailStartIndex + index)}
                        selected={currentIndex == thumbnailStartIndex + index}
                    />
                ))}
            </div>
        </div>
    )
}

function CurrentImage({ currentIndex, images, slideDirection }: { currentIndex: number, images: ImageBasics[], slideDirection: 'left' | 'right' | undefined }) {
    return (
        <div className='relative w-full h-64 md:h-80 rounded sm:rounded-none'>
            <img
                key={currentIndex}
                src={'/' + images[currentIndex].image_url}
                alt='Trenutna slika objekta'
                className={`w-full h-full object-cover sm:object-contain transition-all duration-500 ease-out ${slideDirection == 'left' ? 'sm:animate-slide-left' : slideDirection == 'right' ? 'sm:animate-slide-right' : ''}`}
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

function Thumbnail({ image, onClick, selected }: { image: ImageBasics, onClick: () => void, selected: boolean }) {
    return (
        <button
            onClick={onClick}
            className={`h-16 sm:h-20 xl:h-24 overflow-hidden w-full rounded hover:opacity-90 transition-all duration-150 ease-linear ${selected ? 'border-4 border-transparent' : ''}`}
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
