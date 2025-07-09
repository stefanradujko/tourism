import Button from '@/app/components/ui/button'
import { Room_Type, Tour } from '@prisma/client'
import dayjs from 'dayjs'
import Link from 'next/link'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import LoginIcon from '@mui/icons-material/Login'
import { Divider } from '@mui/material'
import Underline from '@/app/components/ui/underline'
export default function Style({ numAdults, childrenArray, propertyName, tour, room, totalPrice }: { numAdults: number, childrenArray: number[], propertyName: string, tour: Tour, room: Room_Type, totalPrice?: number }) {
    return (
        <div className='h-full w-full flex items-center justify-center'>
            <div className='max-w-2xl w-full bg-white rounded shadow p-8 space-y-5'>
                <Header />
                <Body numAdults={numAdults} childrenArray={childrenArray} propertyName={propertyName} tour={tour} room={room} totalPrice={totalPrice} />
                <Footer link={`/pages/payment/checkout?tourId=${tour.id}&roomId=${room.id}&numAdults=${numAdults}&children=${childrenArray}`} />
            </div>
        </div>
    )
}

function Header() {
    return (
        <div className='space-y-1 leading-none w-fit mx-auto'>
            <h1 className='text-3xl font-bold'>Rezervacija</h1>
            <Underline />
        </div>
    )
}

function Body({ numAdults, childrenArray, propertyName, tour, room, totalPrice }: { numAdults: number, childrenArray: number[], propertyName: string, tour: Tour, room: Room_Type, totalPrice?: number }) {
    return (
        <div className='space-y-6'>
            <div>
                <h2 className='text-xl font-semibold text-primary mb-3'>Kako funkcioniše proces rezervisanja:</h2>
                <ul className='space-y-3'>
                    {[
                        'Na sledećem koraku bićete zatraženi da unesete podatke za plaćanje',
                        'Nakon što unesete podatke, zahtev za odobrenje će biti poslat agenciji',
                        'Status rezervacije možete videti na vašem profilu u sekciji Rezervacije',
                        'Tek nakon što rezervacija bude odobrena, novac će biti skinut sa Vašeg računa',
                        'Dobićete email sa potvrdom rezervacije',
                        'Naša politika otkazivanja omogućava otkazivanje do 48 sati pre početka putovanja'
                    ].map((item, i) => (
                        <li key={i} className='flex items-center gap-3'>
                            <TaskAltIcon className='text-highlight' />
                            <span className={i == 3 ? 'font-bold' : ''}>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className='bg-secondary rounded p-5 shadow space-y-4'>
                <div className='font-semibold text-primary text-lg flex items-center leading-none'>
                    <h2>Vaša rezervacija</h2>
                </div>
                <div className='grid sm:grid-cols-2 gap-5'>
                    <div className='space-y-2'>
                        <InfoItem label='Smeštaj' value={propertyName} />
                        <InfoItem label='Soba' value={room.name} />
                        <InfoItem label='Polazak' value={dayjs(tour.start_date).format('DD.MM.YYYY.')} />
                    </div>
                    <div className='space-y-2'>
                        <InfoItem label='Broj dana' value={`${dayjs(tour.end_date).diff(tour.start_date, 'day') + 1}`} />
                        <InfoItem label='Broj odraslih' value={numAdults.toString()} />
                        <InfoItem label='Broj dece' value={`${childrenArray.length} ${childrenArray.length > 0 ? 'uzrasta' : ''} ${childrenArray.join(', ')}`} />
                    </div>
                </div>
                <Divider />
                <InfoItem label='Ukupna cena' value={typeof totalPrice === 'number' ? `${totalPrice} €` : ''} isHighlighted={true} />
            </div>
        </div>
    )
}

function InfoItem({ label, value, isHighlighted = false }: { label: string, value: string, isHighlighted?: boolean }) {
    return (
        <div className='flex justify-between gap-2'>
            <span className={`${isHighlighted ? 'font-semibold text-lg leading-none' : 'font-medium'}`}>{label}:</span>
            <span className={`${isHighlighted ? 'font-bold text-lg' : ''}`}>{value}</span>
        </div>
    )
}

function Footer({ link }: { link: string }) {
    return (
        <div className='flex flex-col items-center gap-4'>
            <Link href={link} className='w-full max-w-xs'>
                <Button className='flex items-center justify-center gap-2'>
                    <span>Nastavite Plaćanje</span>
                    <LoginIcon />
                </Button>
            </Link>
            <div className='text-sm text-faint text-center'>
                Nastavljanjem, slažete se sa našim <Link href='/pages/terms-and-conditions' className='text-primary hover:underline'>Uslovima korišćenja</Link>
            </div>
        </div>
    )
}