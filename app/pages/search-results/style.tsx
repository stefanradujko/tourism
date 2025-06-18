import { SearchResultsPost } from '../../lib/utils'
import dayjs from 'dayjs'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import NextImage from 'next/image'
import Filters from '@/app/components/filters/filters'
import Rating from '@/app/components/ui/rating'
import Paging from '@/app/components/ui/paging'
import Link from 'next/link'
import { propertyAmenities } from '@/app/lib/options'
import { propertyTypeOptions } from '@/app/lib/options'
import { Suspense } from 'react'

export default function Style({ posts, offer, location, numAdults, childrenArray, startDate, numPages }: { posts: SearchResultsPost[], offer: string, location: string, numAdults: string, childrenArray: string | undefined, startDate: string, numPages: number }) {
    return (
        <main className='sm:flex sm:pt-12 gap-4'>
            <Suspense>
                <div className='pb-4'>
                    <Filters />
                </div>
            </Suspense>
            <div className='flex flex-col place-items-center gap-4 w-full'>
                <h1 className='sr-only'>Rezultati pretrage za {location}</h1>
                <div className='relative space-y-4' aria-label='Lista smeštaja'>
                    {posts.map((post, i) => (
                        <Card key={i} post={post} href={`/pages/search-results/${post.id}?offer=${offer}&startDate=${startDate}&numAdults=${numAdults}&children=${childrenArray || ''}&location=${location}`} />
                    ))}
                </div>
                <Suspense>
                    <Paging totalPages={numPages} />
                </Suspense>
            </div>
        </main>
    );
}

function Card({ post, href }: { post: SearchResultsPost, href: string }) {
    return (
        <article
            className='rounded shadow hover:shadow-lg group bg-white transition-shadow duration-200'
            itemScope
            itemType='https://schema.org/LodgingBusiness'
        >
            {post.discount && (<DiscountBadge discount={post.discount} />)}
            <Link href={href} className='grid md:grid-cols-3' target='_blank' rel='noopener noreferrer'>
                <div className='relative w-full h-40 md:h-full rounded-t md:rounded-tr-none md:rounded-l overflow-hidden'>
                    <img
                        src={'/' + post.image_url}
                        alt={`${post.name}`}
                        className='sm:rounded-l object-cover w-full h-full transition-all duration-300 sm:group-hover:scale-95 sm:group-hover:rotate-1 sm:group-hover:rounded-r'
                        itemProp='image'
                    />
                </div>
                <div className='md:col-span-2 flex flex-col gap-2.5 py-3 px-4 sm:group-hover:pr-3 sm:group-hover:ml-1 transition-all duration-200'>
                    <CardHeader post={post} />
                    <CardMidsection post={post} />
                    <Amenities post={post} />
                    <div className='border-t' />
                    <CardFooter post={post} />
                </div>
            </Link>
        </article>
    )
}

function CardHeader({ post }: { post: SearchResultsPost }) {
    return (
        <div className='flex flex-wrap items-center justify-between gap-3 mb-0.5'>
            <h2 className='text-2xl font-bold leading-none mt-1' itemProp='name'>
                {post.name}
                <div className='w-[85%] h-[3px] bg-primary rounded mx-auto' aria-hidden='true' role='presentation' />
            </h2>
            <Rating value={post.stars} readOnly={true} itemProp='starRating' />
        </div>
    )
}

function CardMidsection({ post }: { post: SearchResultsPost }) {
    return (
        <div className='flex items-center justify-between gap-3'>
            <div className='flex flex-wrap gap-3'>
                <span className='text-primary font-medium flex items-center gap-1' itemProp='address'>
                    <LocationOnIcon fontSize='small' aria-hidden='true' />
                    <span itemProp='addressLocality'>{post.location}</span> · <span itemProp='addressCountry'>{post.country}</span>
                </span>
                <span className='px-3 py-1 bg-secondary rounded-full text-sm' aria-label='Tip smeštaja'>
                    {propertyTypeOptions.find(option => option.key == post.type)?.label}
                </span>
            </div>
            <NextImage
                className='h-7 w-auto'
                src={'/' + post.agency_logo_url}
                alt={`Logo agencije - ${post.agency_name}`}
                width={40}
                height={25}
                itemProp='logo'
            />
        </div>
    )
}

function Amenities({ post }: { post: SearchResultsPost }) {
    const availableAmenities = propertyAmenities.filter(amenity =>
        post[amenity.key as keyof SearchResultsPost] == true
    )

    return (
        <div className='flex flex-wrap gap-2.5 text-green-600 text-sm' aria-label='Pogodnosti objekta'>
            {availableAmenities.map(({ key, label }) =>
                post[key as keyof SearchResultsPost] && (
                    <span key={key} className='px-3 py-1 bg-green-50 rounded-full' itemProp='amenityFeature'>
                        {label}
                    </span>
                )
            )}
        </div>
    );
}

function CardFooter({ post }: { post: SearchResultsPost }) {
    return (
        <div className='flex flex-wrap gap-3 justify-between'>
            <div className='self-end'>
                <span className='font-medium mr-1'>Polasci od:</span>
                <span itemProp='checkinTime' aria-label='Najraniji datum polaska' className='mr-1'>
                    {dayjs(Number(post.min_start_date)).format('DD.MM.YY')}
                </span>
            </div>
            <div className='flex gap-2 items-end'>
                <span>od</span>
                <div className='text-2xl font-bold text-primary leading-[0.8]' itemProp='priceRange'>
                    {post.min_price}€
                </div>
                {post.discount && (
                    <span className='line-through text-faint text-lg font-medium' aria-label='Originalna cena'>
                        {post.min_price / (1 - post.discount)}€
                    </span>
                )}
            </div>
        </div>
    )
}
function DiscountBadge({ discount }: { discount: number }) {
    return (
        <div className='absolute left-0 top-3 rounded-r font-medium bg-primary text-white px-3 py-1 text-lg z-10' aria-label='Popust'>
            Popust {Math.round(discount * 100)}%
        </div>
    )
}

