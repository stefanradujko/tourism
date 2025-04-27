import { DashboardPost } from '@/app/lib/utils'
import Link from 'next/link'
import NextImage from 'next/image'
import { Divider } from '@mui/material'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import Paging from '@/app/components/ui/paging'
import Button from '@/app/components/ui/button'
import { propertyAmenities, propertyTypeOptions } from '@/app/lib/options'
import Rating from '@/app/components/ui/rating'
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { Suspense } from 'react'

export default function Style({ numPages, posts }: { numPages: number, posts: DashboardPost[] }) {
    return (
        <main className='grid sm:pt-12 place-items-center gap-4'>
            <Link href='/pages/manage-posts/new'>
                <Button className='px-5 text-lg'>
                    Dodaj Objekat
                </Button>
            </Link>
            <section className='grid sm:grid-cols-2 xl:grid-cols-3 gap-4'>
                <h1 className='sr-only'>Menadžment Turističkih Objekata</h1>
                {posts.map((post, i) => (
                    <Card key={i} post={post} />
                ))}
            </section>
            <Suspense>
                <Paging totalPages={numPages} />
            </Suspense>
        </main>
    )
}

function Card({ post }: { post: DashboardPost }) {
    return (
        <div className='bg-white rounded border shadow hover:shadow-hover transition-shadow duration-200' >
            <div className='relative h-40 w-full rounded-t overflow-hidden'>
                <NextImage
                    src={"/" + post.imageUrl}
                    alt={post.name}
                    fill={true}
                    sizes='(max-width: 1024px) 80vw, (max-width: 1536px) 33vw, 20vw'
                    priority={true}
                    className='object-cover'
                />
                <Link href={`/pages/search-results/${post.id}`} className='absolute top-1.5 left-1.5'>
                    <Button className='h-full rounded-full sm:px-2.5 sm:py-2.5'> <ArrowRightIcon /> </Button>
                </Link>
            </div>
            <div className='flex flex-col gap-3 p-3'>
                <CardHeader post={post} />
                <CardMidsection post={post} />
                <Amenities post={post} />
                <Divider />
                <CardFooter post={post} />
            </div>
        </div>
    )
}

function CardHeader({ post }: { post: DashboardPost }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 text-2xl font-bold">
            <h2> {post.name} </h2>
            <Rating value={post.stars} size='medium' readOnly={true} />
        </div>
    )
}

function CardMidsection({ post }: { post: DashboardPost }) {
    return (
        <div className='flex items-center justify-between gap-3'>
            <div className='text-primary font-medium flex items-center gap-1'>
                <LocationOnIcon fontSize='small' />
                {post.location} · {post.country}
            </div>
            <span className='px-3 py-1 bg-secondary rounded-full text-sm'>
                {propertyTypeOptions.find(option => option.key == post.type)?.label}
            </span>
        </div>
    )
}

function Amenities({ post }: { post: DashboardPost }) {
    const availableAmenities = propertyAmenities.filter(amenity =>
        post[amenity.key as keyof DashboardPost] == true
    )

    return (
        <div className='flex flex-wrap gap-3 text-green-600 text-sm'>
            {availableAmenities.map((amenity, i) => (
                <span key={i} className='px-3 py-1 bg-green-50 rounded-full'>{amenity.label}</span>
            ))}
        </div>
    )
}

function CardFooter({ post }: { post: DashboardPost }) {
    return (
        <div className='flex flex-wrap gap-3 justify-between items-center'>
            <span className='text-lg font-medium'> Br. slobodnih soba: </span>
            <Link href={`/pages/manage-posts/${post.id}`}>
                <Button> Izmeni </Button>
            </Link>
        </div>
    )
}