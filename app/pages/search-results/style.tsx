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
import Underline from '@/app/components/ui/underline'

export default function Style({ posts, offer, location, numAdults, childrenArray, startDate, numPages }: { posts: SearchResultsPost[], offer: string, location: string, numAdults: string, childrenArray: string | undefined, startDate: string, numPages: number }) {
    return (
        <main className='sm:flex pt-3 lg:pt-12 gap-4'>
            <Suspense>
                <div className='sm:pb-4'>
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
            <Link href={href} className='grid lg:grid-cols-3' target='_blank' rel='noopener noreferrer'>
                <div className='relative w-full h-40 lg:h-full rounded-t lg:rounded-tr-none lg:rounded-l overflow-hidden lg:group-hover:scale-95 lg:group-hover:rotate-1 lg:group-hover:rounded-r transition-all duration-300'>
                    <img
                        src={'/' + post.image_url}
                        alt={`${post.name}`}
                        className='object-cover w-full h-full'
                        itemProp='image'
                    />
                    {post.discount && (<DiscountBadge discount={post.discount} />)}
                </div>
                <div className='lg:col-span-2 flex flex-col gap-2.5 py-3 px-4 lg:group-hover:pr-3 lg:group-hover:ml-1 transition-all duration-200'>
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
            <div className='text-2xl font-bold leading-none mt-1' itemProp='name'>
                <h2>{post.name}</h2>
                <Underline />
            </div>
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
                <div className='text-2xl font-bold text-primary leading-[0.85]' itemProp='priceRange'>
                    {post.min_price}€
                </div>
                {post.discount && (
                    <span className='line-through text-faint text-lg leading-none font-medium self-start' aria-label='Originalna cena'>
                        {Math.round(post.min_price / (1 - post.discount))}€
                    </span>
                )}
                {post.discount && (
                  <span className="px-3 py-1 bg-red-600 rounded-full text-sm text-white ml-2">
                    POPUSTI DO {post.discount * 100}%
                  </span>
                )}
            </div>
        </div>
    )
}
function DiscountBadge({ discount }: { discount: number }) {
    return (
        <div className='absolute left-0 top-3 rounded-r font-medium bg-primary-gradient text-white px-3 py-1 text-lg z-10' aria-label='Popust'>
            Popust {discount * 100}%
        </div>
    )
}

