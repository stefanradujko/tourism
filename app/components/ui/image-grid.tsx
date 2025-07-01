import { ImageGridOption } from '@/app/lib/utils'
import Link from 'next/link'

export default function ImageGrid({ images }: { images: ImageGridOption[] }) {
    return (
        <div>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6'>
                {images.map((image) => (
                    <Link key={image.title} href={image.link} className='aspect-square relative hover:opacity-90 shadow hover:shadow-hover transition-all duration-300 group rounded overflow-hidden'>
                        <img src={image.imageUrl} alt={image.title} className='w-full h-full object-cover' />
                        <div className='absolute bottom-0 tracking-wide left-2 p-5 leading-none text-white font-bold text-3xl drop-shadow group-hover:left-3.5 transition-all duration-200'>{image.title}</div>
                    </Link>
                ))}
            </div>
        </div>
    )
}