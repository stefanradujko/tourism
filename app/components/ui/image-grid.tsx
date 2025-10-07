import { ImageGridOption } from '@/app/lib/utils'
import Link from 'next/link'
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt'
import ExploreIcon from '@mui/icons-material/Explore'

export default function ImageGrid({
    images,
    lazyLoading = false
}: {
    images: ImageGridOption[]
    lazyLoading?: boolean
}) {
    return (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-8'>
            {images.map((image, index) => (
                <Link
                    key={index}
                    href={image.link}
                    className='group relative aspect-[4/5] overflow-hidden rounded animate-fadeInRiseUp duration-300 ease-linear opacity-0'
                    style={{
                        animationDelay: `${index * 100}ms`,
                        animationFillMode: 'forwards',
                    }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={image.imageUrl}
                        alt={image.title}
                        loading={lazyLoading ? 'lazy' : 'eager'}
                        className='w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105 group-hover:brightness-110 will-change-transform'
                    />

                    <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-50 transition-opacity duration-500 ease-out' />

                    <div className='absolute bottom-7 left-8 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500 ease-out will-change-transform space-y-1.5'>
                        <h2 className='text-white leading-none font-semibold text-3xl drop-shadow'>
                            {image.title}
                        </h2>
                        <div className='w-28 h-1 bg-primary-gradient rounded-full transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out origin-left will-change-transform' />
                        <div className='text-white flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out'>
                            <ExploreIcon />
                            <span className='font-semibold text-base lg:text-lg drop-shadow'>
                                Istraži ponude
                            </span>
                        </div>
                    </div>

                    <div className='absolute top-6 right-6 transform translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500 ease-out bg-primary rounded-full p-3 shadow'>
                        <ArrowRightAltIcon className='text-white' />
                    </div>
                </Link>
            ))}
        </div>
    )
}