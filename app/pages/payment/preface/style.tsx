import Button from '@/app/components/ui/button'
import { Room_Type, Tour } from '@prisma/client'
import dayjs from 'dayjs'
import Link from 'next/link'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import LoginIcon from '@mui/icons-material/Login'
import Underline from '@/app/components/ui/underline'

export default function Style({ numAdults, childrenArray, propertyName, tour, room, totalPrice }: { numAdults: number, childrenArray: number[], propertyName: string, tour: Tour, room: Room_Type, totalPrice: number }) {
    return (
        <div className='h-full w-full flex items-center justify-center py-4 lg:py-14'>
            <div className='max-w-2xl w-full rounded bg-white shadow-hover p-8 md:px-10 py-9 transition-all duration-200 space-y-7'>
                <Header />
                <Body numAdults={numAdults} childrenArray={childrenArray} propertyName={propertyName} tour={tour} room={room} totalPrice={totalPrice} />
                <Footer link={`/pages/payment/checkout?tourId=${tour.id}&roomId=${room.id}&numAdults=${numAdults}&children=${childrenArray}`} />
            </div>
        </div>
    )
}

function Header() {
    return (
        <div className='text-center space-y-5'>
            <h1 className='text-4xl font-bold w-fit mx-auto'>
                Rezervacija
                <Underline className='mt-1' />
            </h1>
            <p className='text-faint text-sm max-w-2xl'>Pregledajte detalje rezervacije pre nego što nastavite sa plaćanjem.</p>
        </div>
    )
}

function Body({ numAdults, childrenArray, propertyName, tour, room, totalPrice }: { numAdults: number, childrenArray: number[], propertyName: string, tour: Tour, room: Room_Type, totalPrice: number }) {
    return (
        <div className='space-y-7'>
            <div className='space-y-6'>
                <h2 className='text-xl font-semibold'>Kako funkcioniše proces rezervisanja:</h2>
                <ul className='space-y-3'>
                    {[
                        // 'Na sledećem koraku bićete zatraženi da unesete podatke za plaćanje',
                        // 'Nakon što unesete podatke, zahtev za odobrenje će biti poslat agenciji',
                        // 'Status rezervacije možete videti na vašem profilu u sekciji Rezervacije',
                        // 'Tek nakon što rezervacija bude odobrena, novac će biti skinut sa Vašeg računa',
                        // 'Dobićete email sa potvrdom rezervacije',
                        // 'Naša politika otkazivanja omogućava otkazivanje do 48 sati pre početka putovanja'
                        'Klikom na dugme "Nastavite Plaćanje" rezervišete smeštaj.',
                        'Imate 24h da uplatite avans na bilo koji od ponuđenih načina, u suprotnom rezervacija će biti otkazana.',
                        'Nakon uplate avansa, agencija će Vas kontaktirati o detaljima putovanja.',
                        'Ukoliko želite da otkažete rezervaciju, možete to učiniti klikom na dugme "Otkaži" u sekciji "Rezervacije", pri čemu podležete uslovima otkazivanja agencije.',
                    ].map((item, i) => (
                        <li key={i} className='flex items-start gap-3'>
                            <TaskAltIcon className='text-primary mt-0.5 flex-shrink-0' fontSize='small' />
                            <span className={`${i == 1 ? 'font-semibold' : ''} leading-relaxed`}>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className='bg-secondary rounded-xl p-6 border border-border-faint space-y-5'>
                <div className='text-center mx-auto w-fit'>
                    <h2 className='text-xl font-semibold'>Vaša rezervacija</h2>
                    <Underline />
                </div>

                <div className='grid sm:grid-cols-2 gap-6'>
                    <div className='space-y-3'>
                        <InfoItem label='Smeštaj' value={propertyName} />
                        <InfoItem label='Soba' value={room.name} />
                        <InfoItem label='Polazak' value={dayjs(tour.start_date).format('DD.MM.YYYY.')} />
                    </div>
                    <div className='space-y-3'>
                        <InfoItem label='Broj dana' value={`${dayjs(tour.end_date).diff(tour.start_date, 'day') + 1}`} />
                        <InfoItem label='Broj odraslih' value={numAdults.toString()} />
                        <InfoItem label='Broj dece' value={`${childrenArray.length} ${childrenArray.length > 0 ? 'uzrasta' : ''} ${childrenArray.join(', ')}`} />
                    </div>
                </div>

                <div className='border-t pt-4'>
                    <InfoItem label='Ukupna cena' value={`${totalPrice} €`} isHighlighted={true} />
                </div>
            </div>
        </div>
    )
}

function InfoItem({ label, value, isHighlighted = false }: { label: string, value: string, isHighlighted?: boolean }) {
    return (
        <div className='flex justify-between items-start gap-3'>
            <span className={`${isHighlighted ? 'font-semibold text-lg' : 'font-medium text-faint'}`}>
                {label}:
            </span>
            <span className={`${isHighlighted ? 'font-bold text-xl text-primary' : 'font-medium'}`}>
                {value}
            </span>
        </div>
    )
}

function Footer({ link }: { link: string }) {
    return (
        <div className='space-y-5'>
            <Link href={link} className='block'>
                <Button className=''>
                    <span>Nastavite Plaćanje</span>
                    <LoginIcon className='py-0.5 ml-1' />
                </Button>
            </Link>
            <div className='text-sm text-faint text-center leading-relaxed'>
                Nastavljanjem, slažete se sa našim{' '}
                <Link href='/pages/terms-and-conditions' className='text-primary hover:underline font-medium'>
                    Uslovima korišćenja
                </Link>
            </div>
        </div>
    )
}