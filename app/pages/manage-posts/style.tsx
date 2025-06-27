'use client'
import { DashboardPost, NumRoomsPerTour } from '@/app/lib/utils'
import Link from 'next/link'
import NextImage from 'next/image'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import Paging from '@/app/components/ui/paging'
import Button from '@/app/components/ui/button'
import { propertyTypeOptions } from '@/app/lib/options'
import Rating from '@/app/components/ui/rating'
import { Suspense } from 'react'
import dayjs from 'dayjs'
import PostAddIcon from '@mui/icons-material/PostAdd'
import DeleteIcon from '@mui/icons-material/Delete'
import { useRouter } from 'next/navigation'
import { deleteProperty } from '@/app/api/actions/delete'
import ConfirmationDialog from '@/app/components/ui/confirmation-dialog'
import React from 'react'
import Alert from '@/app/components/ui/alert'
import Underline from '@/app/components/ui/underline'

export default function Style({ numPages, posts, numRoomsPerTour }: { numPages: number, posts: DashboardPost[], numRoomsPerTour: NumRoomsPerTour[] }) {
    return (
        <main className='grid pt-3 lg:pt-12 place-items-center gap-3'>
            <Link href='/pages/manage-posts/new'>
                <Button className='space-x-1 drop-shadow-faint'>
                    <span>Dodaj Oglas</span>
                    <PostAddIcon className='pb-0.5' />
                </Button>
            </Link>
            <div className='grid sm:grid-cols-2 xl:grid-cols-3 gap-4'>
                {posts.map((post, i) => (
                    <Card key={i} post={post} numRoomsPerTour={numRoomsPerTour} />
                ))}
            </div>
            <Suspense>
                <Paging totalPages={numPages} />
            </Suspense>
        </main>
    )
}

function Card({ post, numRoomsPerTour }: { post: DashboardPost, numRoomsPerTour: NumRoomsPerTour[] }) {
    const [alertEnabled, setAlertEnabled] = React.useState(false)
    const alertMessage = React.useRef<string>('')
    return (
        <div className='bg-white rounded border shadow hover:shadow-hover transition-shadow duration-200 flex flex-col' >
            <div className='relative h-40 w-full rounded-t overflow-hidden'>
                <NextImage
                    src={'/' + post.image_url}
                    alt={post.name}
                    fill={true}
                    sizes='(max-width: 1024px) 80vw, (max-width: 1536px) 33vw, 20vw'
                    priority={true}
                    className='object-cover'
                />
            </div>
            <div className='flex flex-col gap-3 p-4 flex-1 justify-between -mt-1'>
                <div className='space-y-3'>
                    <CardHeader post={post} setAlertEnabled={setAlertEnabled} alertMessage={alertMessage} />
                    <CardMidsection post={post} />
                    <Alert enabled={alertEnabled} message={alertMessage.current} onClose={() => setAlertEnabled(false)} />
                    <RoomsPerTour propertyId={post.id} numRoomsPerTour={numRoomsPerTour} />
                </div>
                <div className='space-y-3'>
                    <CardFooter post={post} />
                    
                </div>
            </div>
        </div>
    )
}

function CardHeader({ post, setAlertEnabled, alertMessage }: { post: DashboardPost, setAlertEnabled: (v: boolean) => void, alertMessage: React.MutableRefObject<string> }) {
    const router = useRouter()
    const [isPending, setIsPending] = React.useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = React.useState(false)

    const handleDelete = async () => {
        setIsPending(true)
        const res = await deleteProperty(post.id)
        if (res.success) {
            router.refresh()
        } else {
            alertMessage.current = res.error || 'Greška prilikom brisanja oglasa.'
            setAlertEnabled(true)
        }
        setIsPending(false)
        setShowDeleteDialog(false)
    }

    return (
        <>
            <div className='flex items-center justify-between gap-3 text-2xl font-bold'>
                <div className='flex flex-wrap items-center gap-2 text-2xl font-bold'>
                    <Link href={`/pages/search-results/${post.id}`} className='group'>
                        <h2 className='mt-1 leading-none group-hover:text-blue-600'> {post.name} </h2>
                        <Underline className='group-hover:bg-none group-hover:bg-blue-600' />
                    </Link>
                    <Rating value={post.stars} size='medium' readOnly={true} />
                </div>
                <Button
                    paddingX='2'
                    paddingY='0'
                    disabled={isPending}
                    onClick={() => setShowDeleteDialog(true)}
                    className='text-primary w-min'
                >
                    <DeleteIcon fontSize='small' />
                </Button>
            </div>
            {showDeleteDialog && <ConfirmationDialog
                onClose={() => setShowDeleteDialog(false)}
                onConfirm={handleDelete}
                title='Brisanje objekta'
                message='Da li ste sigurni da želite da obrišete ovaj oglas? Ova akcija je nepovratna.'
            />}
        </>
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

function RoomsPerTour({ propertyId, numRoomsPerTour }: { propertyId: string, numRoomsPerTour: NumRoomsPerTour[] }) {
    return (
        <div>
            <div className='flex gap-3 justify-between'>
                <div className='space-y-3'>
                    <div className='font-semibold'>Ture:</div>
                    {numRoomsPerTour.map((numRoomsPerTour, i) => {
                        if (numRoomsPerTour.property_id == propertyId) {
                            return (
                                <div key={i}>{dayjs(numRoomsPerTour.start_date).format('DD.MM.YYYY')} - {dayjs(numRoomsPerTour.end_date).format('DD.MM.YYYY')}</div>
                            )
                        }
                    })}
                </div>
                <div className='flex flex-col gap-3 items-end'>
                    <div className='font-semibold'>Preostale Sobe:</div>
                    {numRoomsPerTour.map((numRoomsPerTour, i) => {
                        if (numRoomsPerTour.property_id == propertyId) {
                            return (
                                <div className='font-bold' key={i}>{numRoomsPerTour.num_rooms}</div>
                            )
                        }
                    })}
                </div>
            </div>
            {numRoomsPerTour.length == 4 && <div className='flex justify-center text-2xl -my-1 leading-none'>. . .</div>}
        </div>
    )
}

function CardFooter({ post }: { post: DashboardPost }) {
    return (
        <Link href={`/pages/manage-posts/${post.id}`}>
            <Button> Izmeni </Button>
        </Link>
    )
}