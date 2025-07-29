import { ImageGridOption } from '@/app/lib/utils'
import Link from 'next/link'
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt'

export default function ImageGrid({
    images
}: {
    images: ImageGridOption[]
}) {
    return (
        <div>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-8'>
                {images.map((image) => (
                    <Link
                        key={image.title}
                        href={image.link}
                        className='group aspect-square relative hover:opacity-90 shadow hover:shadow-hover transition-all duration-150 ease-linear rounded overflow-hidden'
                    >
                        <img
                            src={image.imageUrl}
                            alt={image.title}
                            className='w-full h-full object-cover group-hover:scale-105 transition-all duration-500 '
                        />
                        <div className='absolute left-7 bottom-5 will-change-transform group-hover:translate-y-0 translate-y-2 transition-transform duration-500'>
                            <h2 className='text-white leading-none font-bold text-3xl drop-shadow'>
                                {image.title}
                            </h2>

                            <div className='w-full rounded-full h-0.5 bg-white/95 mt-2 origin-left will-change-transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500' />

                            <p className='text-white font-semibold drop-shadow mt-2.5 will-change-auto opacity-0 group-hover:opacity-100 transition-opacity duration-500'>
                                Istraži ponude
                            </p>
                        </div>

                        {/* Hover effect accent */}
                        <div className='absolute top-4 right-4 p-1.5 bg-white/15 backdrop-blur-md text-white shadow rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 '>
                            <ArrowRightAltIcon />
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}