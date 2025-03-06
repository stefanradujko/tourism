import React, { useState } from 'react';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { Image } from "@/app/lib/utils";
import NextImage from 'next/image';

export default function ImageSlider({ images }: { images: Image[] }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [thumbnailStartIndex, setThumbnailStartIndex] = useState(0);
    const [slideDirection, setSlideDirection] = useState<'left' | 'right' | undefined>(undefined);
    const visibleThumbnails = images.length > 5 ? 5 : images.length;

    const handlePrev = () => {
        setSlideDirection('right');
        const newIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);

        if (newIndex < thumbnailStartIndex) {
            setThumbnailStartIndex(newIndex);
        } else if (newIndex === images.length - 1) {
            setThumbnailStartIndex(images.length - visibleThumbnails);
        }
    };

    const handleNext = () => {
        setSlideDirection('left');
        const newIndex = currentIndex === images.length - 1 ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);

        if (newIndex >= thumbnailStartIndex + visibleThumbnails) {
            setThumbnailStartIndex(newIndex - visibleThumbnails + 1);
        } else if (newIndex === 0) {
            setThumbnailStartIndex(0);
        }
    };

    const handleThumbnailClick = (index: number) => {
        setSlideDirection(index > currentIndex ? 'left' : 'right');
        setCurrentIndex(index);
    };

    return (
        <div>
            <div className="relative rounded-lg bg-stone-300 overflow-hidden">
                <div className="relative w-full h-64 md:h-80">
                    <NextImage
                        key={currentIndex}
                        src={"/" + images[currentIndex].imageUrl}
                        alt=""
                        width={500}
                        height={300}
                        className={`absolute w-full h-full object-contain transition-all duration-500 ease-out ${slideDirection === 'left' ? 'animate-slide-left' : slideDirection === 'right' ? 'animate-slide-right' : ''
                            }`}
                    />
                </div>
                <button
                    onClick={handlePrev}
                    className="ml-1 absolute top-1/2 left-0 -translate-y-1/2 bg-white bg-opacity-50 hover:bg-opacity-80 p-2 rounded-full"
                >
                    <KeyboardArrowLeftIcon />
                </button>
                <button
                    onClick={handleNext}
                    className="mr-1 absolute top-1/2 right-0 -translate-y-1/2 bg-white bg-opacity-50 hover:bg-opacity-80 p-2 rounded-full"
                >
                    <KeyboardArrowRightIcon />
                </button>
            </div>
            <div className={`relative mt-4 rounded-lg overflow-hidden grid gap-1`}
                style={{ gridTemplateColumns: `repeat(${visibleThumbnails}, minmax(0, 1fr))` }}>
                <div
                    className={`absolute h-14 sm:h-20 xl:h-24 border-4 border-gray-300 transition-transform duration-300 ease-in-out
                         ${currentIndex === thumbnailStartIndex ? 'rounded-l-lg' : currentIndex === thumbnailStartIndex + visibleThumbnails - 1 ? 'rounded-r-lg' : ''}`}
                    style={{
                        transform: `translateX(${(currentIndex - thumbnailStartIndex) * 100}%)`,
                        width: `${100 / visibleThumbnails}%`
                    }}
                />
                {images.slice(thumbnailStartIndex, thumbnailStartIndex + visibleThumbnails).map((image, index) => (
                    <button
                        key={thumbnailStartIndex + index}
                        onClick={() => handleThumbnailClick(thumbnailStartIndex + index)}
                        className="h-14 sm:h-20 xl:h-24 overflow-hidden"
                    >
                        <NextImage
                            src={"/" + image.imageUrl} alt=""
                            className="w-full h-full object-cover"
                            width={80}
                            height={50}
                        />
                    </button>
                ))}
            </div>
        </div>
    );
};
