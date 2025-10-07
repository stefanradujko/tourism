'use client'

import { DashboardPost, NumRoomsPerTour, Variable } from '@/app/lib/utils'
import Link from 'next/link'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import Paging from '@/app/components/ui/paging'
import Button from '@/app/components/ui/button'
import Rating from '@/app/components/ui/rating'
import { Suspense, useState } from 'react'
import dayjs from 'dayjs'
import PostAddIcon from '@mui/icons-material/PostAdd'
import DeleteIcon from '@mui/icons-material/Delete'
import { useRouter } from 'next/navigation'
import { deleteProperty } from '@/app/api/actions/delete'
import ConfirmationDialog from '@/app/components/ui/confirmation-dialog'
import React from 'react'
import Alert from '@/app/components/ui/alert'
import Underline from '@/app/components/ui/underline'
import PageTitle from '@/app/components/ui/page-title'

export default function Style({ numPages, posts, numRoomsPerTour }: { numPages: number, posts: DashboardPost[], numRoomsPerTour: NumRoomsPerTour[] }) {
    const [navigatingButtonId, setNavigatingButtonId] = useState<string | null>(null)

    return (
        <main className='flex flex-col py-4 sm:py-6 xl:py-14 place-items-center gap-6 xl:gap-7'>
            <PageTitle title='Upravljanje Oglasima' description='Pregledajte, uređujte i upravljajte vašim oglasima za smeštaj.' />
            <Link href='/pages/manage-posts/new'>
                <Button
                    disabled={navigatingButtonId == 'new'}
                    onClick={() => setNavigatingButtonId('new')}
                    className='bg-primary-gradient hover:shadow-lg hover:shadow-primary/20 transition-all duration-200'
                >
                    <div className='flex items-center justify-center gap-1'>
                        <span>Dodaj Oglas</span>
                        <PostAddIcon fontSize='small' />
                    </div>
                </Button>
            </Link>

            <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8 w-full'>
                {posts.map((post, i) => (
                    <Card key={i} post={post} numRoomsPerTour={numRoomsPerTour} navigatingButtonId={new Variable(navigatingButtonId, setNavigatingButtonId)} />
                ))}
            </div>

            <Suspense>
                <Paging totalPages={numPages} />
            </Suspense>
        </main>
    )
}

function Card({ post, numRoomsPerTour, navigatingButtonId }: { post: DashboardPost, numRoomsPerTour: NumRoomsPerTour[], navigatingButtonId: Variable<string | null> }) {
    const [alertEnabled, setAlertEnabled] = React.useState(false)
    const alertMessage = React.useRef<string>('')
    return (
        <div className='group/card bg-white rounded border hover:shadow-hover transition-shadow duration-300 flex flex-col overflow-hidden' >
            <div className='relative h-40 w-full'>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={post.image_url}
                    alt={post.name}
                    className='w-full h-full object-cover'
                />
            </div>
            <div className='flex flex-col gap-5 px-7 py-6 flex-1 justify-between'>
                <div className='space-y-5'>
                    <CardHeader post={post} />
                    <CardMidsection post={post} setAlertEnabled={setAlertEnabled} alertMessage={alertMessage} />
                    <Alert enabled={alertEnabled} message={alertMessage.current} onClose={() => setAlertEnabled(false)} />
                    <RoomsPerTour propertyId={post.id} numRoomsPerTour={numRoomsPerTour} />
                </div>
                <div>
                    <CardFooter post={post} navigatingButtonId={navigatingButtonId} />
                </div>
            </div>
        </div>
    )
}

function CardHeader({ post }: { post: DashboardPost }) {
    return (
        <div className='flex flex-col justify-center items-center text-center gap-2 text-2xl font-bold h-16'>
            <Link href={`/pages/search-results/${post.id}`} className='group'>
                <h2 className='leading-none group-hover:text-blue-600'> {post.name} </h2>
                <Underline className='group-hover:bg-none group-hover:bg-blue-600 mt-1' />
            </Link>
            <Rating value={post.stars} size='medium' readOnly={true} />
        </div>
    )
}

function CardMidsection({ post, setAlertEnabled, alertMessage }: { post: DashboardPost, setAlertEnabled: (v: boolean) => void, alertMessage: React.MutableRefObject<string> }) {
    const [isPending, setIsPending] = React.useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = React.useState(false)

    const router = useRouter()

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
        <div className='flex items-center justify-between gap-3'>
            <div className='font-medium flex items-center gap-1'>
                <LocationOnIcon fontSize='small' className='text-primary' />
                {post.country ? `${post.location} · ${post.country}` : post.location}
            </div>
            <Button
                disabled={isPending}
                onClick={() => setShowDeleteDialog(true)}
                className='text-primary w-min !px-2 !py-1.5 !rounded-lg'
            >
                <DeleteIcon fontSize='small' />
            </Button>
            {showDeleteDialog && <ConfirmationDialog
                onClose={() => setShowDeleteDialog(false)}
                onConfirm={handleDelete}
                title='Brisanje objekta'
            >
                <div className='text-center'>Da li ste sigurni da želite da obrišete ovaj oglas? </div>
                <div className='text-red-500 font-semibold text-center mt-2'>Ova akcija je nepovratna!</div>
            </ConfirmationDialog>}
        </div>
    )
}

function RoomsPerTour({ propertyId, numRoomsPerTour }: { propertyId: string, numRoomsPerTour: NumRoomsPerTour[] }) {
    const filteredNumRoomsPerTour = numRoomsPerTour.filter(numRoomsPerTour => numRoomsPerTour.property_id == propertyId)

    return (
        <div className='bg-secondary rounded p-4 border border-border-faint space-y-4'>
            <div className='flex gap-4 justify-between font-semibold'>
                <div> Ture:</div>
                <div> Preostale Sobe:</div>
            </div>
            <div className='flex flex-col gap-2'>
                {filteredNumRoomsPerTour.map((numRoomsPerTour, i) => {
                    return (
                        <div key={i} className='flex gap-4 items-center justify-between'>
                            <div className='text-sm font-medium'>
                                {dayjs(numRoomsPerTour.start_date).format('DD.MM.YYYY')} - {dayjs(numRoomsPerTour.end_date).format('DD.MM.YYYY')}
                            </div>
                            <div className='font-bold text-primary' key={i}>{numRoomsPerTour.num_rooms}</div>
                        </div>
                    )
                })}
                {filteredNumRoomsPerTour.length > 3 && <div className='flex justify-center text-2xl -mt-2 leading-none'>. . .</div>}
            </div>
        </div>
    )
}

function CardFooter({ post, navigatingButtonId }: { post: DashboardPost, navigatingButtonId: Variable<string | null> }) {
    return (
        <Link href={`/pages/manage-posts/${post.id}`}>
            <Button
                disabled={navigatingButtonId.get == post.id}
                onClick={() => navigatingButtonId.set(post.id)}
            >
                Izmeni
            </Button>
        </Link>
    )
}