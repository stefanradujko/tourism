import { SearchResultsPost } from '../../lib/utils'
import dayjs from 'dayjs'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import Filters from '@/app/components/filters/filters'
import Rating from '@/app/components/ui/rating'
import Paging from '@/app/components/ui/paging'
import Link from 'next/link'
import { propertyAmenities } from '@/app/lib/options'
import { propertyTypeOptions } from '@/app/lib/options'
import { Suspense } from 'react'
import Underline from '@/app/components/ui/underline'

export default function Style({ posts, location, numAdults, childrenArray, startDate, numResults, endDate }: { posts: SearchResultsPost[], location: string, numAdults: string, childrenArray: string | undefined, startDate: string, numResults: number, endDate?: string }) {
    return (
        <main className='sm:flex py-4 sm:py-6 xl:py-14 gap-6'>
            <aside>
                <Suspense>
                    <Filters />
                </Suspense>
            </aside>
            <div className='flex flex-col gap-5 w-full'>
                <div className='space-y-2'>
                    <h1 className='text-3xl font-bold'>
                        Rezultati pretrage za {location}
                    </h1>
                    <p className='text-faint text-lg'>
                        {numResults == 1 ? 'Pronađen je 1 rezultat' : `Pronađeno je ${numResults} rezultata`}
                    </p>
                </div>

                <div className='relative space-y-5' aria-label='Lista smeštaja'>
                    {posts.map((post, i) => (
                        <Card
                            key={i}
                            post={post}
                            href={`/pages/search-results/${post.id}?startDate=${startDate}&${endDate ? `endDate=${endDate}&` : ''}numAdults=${numAdults}&children=${childrenArray || ''}&location=${location}`}
                        />
                    ))}
                </div>
                <div className='flex justify-center'>
                    <Suspense>
                        <Paging totalPages={Math.ceil(numResults / 10)} />
                    </Suspense>
                </div>
            </div>
        </main>
    );
}

function Card({ post, href }: { post: SearchResultsPost, href: string }) {
    return (
        <article
            className='group relative bg-white rounded overflow-hidden border transition-all duration-300 md:hover:shadow-hover animate-fadeInSlow'
            itemScope
            itemType='https://schema.org/LodgingBusiness'
        >
            <Link href={href} className='block' target='_blank' rel='noopener noreferrer'>
                <div className='flex flex-col lg:flex-row'>
                    <div className='relative lg:w-2/5 aspect-[4/3] h-44 lg:h-auto overflow-hidden'>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={post.image_url}
                            alt={`${post.name}`}
                            className='object-cover w-full h-full'
                            itemProp='image'
                        />
                        {post.discount && (<DiscountBadge discount={post.discount} />)}
                    </div>

                    <div className='lg:w-3/5 flex flex-col justify-between px-6 py-5 space-y-4'>
                        <CardHeader post={post} />
                        <CardMidsection post={post} />
                        <Amenities post={post} />
                        <CardFooter post={post} />
                    </div>
                </div>
            </Link>
        </article>
    )
}

function CardHeader({ post }: { post: SearchResultsPost }) {
    return (
        <div className='flex flex-col gap-4 -mb-1'>
            <div className='text-2xl text-center font-bold w-fit' itemProp='name'>
                <h2>{post.name}</h2>
                <Underline />
            </div>
            <Rating value={post.stars} readOnly={true} itemProp='starRating' size='medium' />
        </div>
    )
}

function CardMidsection({ post }: { post: SearchResultsPost }) {
    return (
        <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='flex flex-wrap items-center gap-4'>
                <div className='flex items-center gap-1.5' itemProp='address'>
                    <LocationOnIcon fontSize='small' className='text-primary' aria-hidden='true' />
                    <span className='font-medium'>
                        <span itemProp='addressLocality'>{post.location}</span>
                        {post.country && (
                            <>
                                <span className='mx-1'>•</span>
                                <span itemProp='addressCountry'>{post.country}</span>
                            </>
                        )}
                    </span>
                </div>
                <span className='flex items-center px-3 py-2 bg-faint-gradient font-medium text-[0.85rem] rounded-full border border-border-faint' aria-label='Tip smeštaja'>
                    {propertyTypeOptions.find(option => option.key == post.type)?.label}
                </span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                className='h-8 w-auto'
                src={post.agency_logo_url}
                alt={`Logo agencije - ${post.agency_name}`}
                itemProp='logo'
            />
        </div>
    )
}

function Amenities({ post }: { post: SearchResultsPost }) {
    const availableAmenities = propertyAmenities.filter(amenity =>
        post[amenity.key as keyof SearchResultsPost] == true
    ).slice(0, 4) // Limit to 4 amenities for better layout

    if (availableAmenities.length == 0) return null

    return (
        <div className='flex flex-wrap gap-2' aria-label='Pogodnosti objekta'>
            {availableAmenities.map(({ key, label }) => (
                <span
                    key={key}
                    className='flex items-center px-3 py-2 bg-green-50 text-green-700 rounded-full text-xs border border-green-100'
                    itemProp='amenityFeature'
                >
                    {label}
                </span>
            ))}
            {propertyAmenities.filter(amenity => post[amenity.key as keyof SearchResultsPost] == true).length > 4 && (
                <span className='flex items-center px-3 py-1.5 text-sm bg-faint-gradient rounded-full border border-border-faint'>
                    +{propertyAmenities.filter(amenity => post[amenity.key as keyof SearchResultsPost] == true).length - 4} više
                </span>
            )}
        </div>
    )
}

function CardFooter({ post }: { post: SearchResultsPost }) {
    return (
        <div className='flex items-start justify-between gap-4'>
            <div className='space-y-1.5'>
                <div className='text-faint'>
                    Polasci od
                </div>
                <div className='text-base font-semibold' itemProp='checkinTime' aria-label='Najraniji datum polaska'>
                    {dayjs(Number(post.min_start_date)).format('DD.MM.YY')}
                </div>
            </div>

            <div className='space-y-1.5'>
                <div className='text-faint'>
                    Cena od
                </div>
                <div className='text-2xl font-semibold tracking-wide text-primary leading-none' itemProp='priceRange'>
                    {Math.round(post.min_price)}€
                </div>
            </div>
        </div>
    )
}

function DiscountBadge({ discount }: { discount: number }) {
    return (
        <div className='absolute left-0 top-5 rounded-r bg-primary-gradient text-white px-3.5 py-2.5 z-10 space-x-1' aria-label='Popust'>
            <span className='font-semibold'>do</span>
            <span className='text-base font-extrabold tracking-wide'>-{discount * 100}%</span>
            <span className='text-base font-semibold'>Popusta</span>
        </div>
    )
}

