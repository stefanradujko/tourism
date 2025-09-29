import PageTitle from '@/app/components/ui/page-title'
import BalanceIcon from '@mui/icons-material/Balance'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import EmailIcon from '@mui/icons-material/Email'
import HandshakeIcon from '@mui/icons-material/Handshake'
import Button from '@/app/components/ui/button'
import AnimatedCounter from '@/app/components/ui/animated-counter'
import SearchIcon from '@mui/icons-material/Search'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import WysiwygIcon from '@mui/icons-material/Wysiwyg'
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn'
import SpeedIcon from '@mui/icons-material/Speed'
import SecurityIcon from '@mui/icons-material/Security'
import AnalyticsIcon from '@mui/icons-material/Analytics'
import StarIcon from '@mui/icons-material/Star'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Za Turističke Agencije',
}

export default function ForAgenciesPage() {
    return (
        <main className='py-4 sm:py-6 xl:py-14 space-y-10'>
            <PageTitle title='Za Turističke Agencije' description='Povećajte prodaju i uprostite poslovanje sa Pick and Travel' />
            <div className='space-y-24'>
                <HeroFeatures />
                <WhyChooseUsSection />
                <HowItWorksSection />
                <PartnershipTermsSection />
                <TestimonialsSection />
                <CallToActionSection />
                <FAQSection />
            </div>
        </main>
    )
}

function HeroFeatures() {
    return (
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-10'>
            <HeroFeature
                count={100}
                label='% RAST PRODAJE'
                description='Prosečno povećanje rezervacija naših partnera'
            />
            <HeroFeature
                count={2000}
                label='DNEVNIH POSETA'
                description='Potencijalnih kupaca vidi Vaše ponude'
            />
            <HeroFeature
                count={20}
                label='% SMANJENJE TROŠKOVA'
                description='Uz naše sisteme marketinga, rezervacija, obaveštenja i online plaćanja'
            />
        </div>
    )
}

function WhyChooseUsSection() {
    return (
        <section>
            <SectionTitle
                title='Zašto Pick and Travel?'
                description='Jedina platforma svog tipa, povećajte prodaju i uprostite poslovanje'
            />

            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-10'>
                <FeatureCard
                    icon={<SearchIcon fontSize='large' />}
                    title='Široki Doseg'
                    description='Vaše ponude vide desetine hiljada potencijalnih kupaca koji aktivno traže putovanja'
                />
                <FeatureCard
                    icon={<AnalyticsIcon fontSize='large' />}
                    title='Marketing'
                    description='Mi reklamiramo Vaše ponude potpuno besplatno'
                />
                <FeatureCard
                    icon={<MonetizationOnIcon fontSize='large' />}
                    title='Transparentne Cene'
                    description='Bez skrivenih troškova - plaćate samo proviziju od ostvarene prodaje'
                />
                <FeatureCard
                    icon={<WysiwygIcon fontSize='large' />}
                    title='Rezervacioni Sistem'
                    description='Vršimo rezervisanje i obaveštavanje korisnika za Vas'
                />
                <FeatureCard
                    icon={<SecurityIcon fontSize='large' />}
                    title='Plationi Sistem'
                    description='Koristite naš sistem za online plaćanje. Mi proveravamo da li su legle uplate i obaveštavamo Vas'
                />
                <FeatureCard
                    icon={<SpeedIcon fontSize='large' />}
                    title='Brza Integracija'
                    description='Jednostavno i brzo postavljanje vaših ponuda - počnite da prodajete već ove nedelje'
                />
            </div>
        </section>
    )
}

function HowItWorksSection() {
    return (
        <section>
            <SectionTitle
                title='Kako Funkcioniše Saradnja?'
                description='Postanite naš partner u samo četiri jednostavna koraka'
                className='!mb-14'
            />
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 lg:gap-12'>
                <StepCard
                    step={1}
                    title='Upit'
                    description='Pošaljite nam upit na info@runotech.com. Kontaktiraćemo Vas u najkraćem roku.'
                    icon={<EmailIcon />}
                />
                <StepCard
                    icon={<HandshakeIcon />}
                    step={2}
                    title='Ugovor'
                    description='Održavamo sastanak i potpisujemo ugovor o saradnji.'
                />
                <StepCard
                    step={3}
                    title='Ponude'
                    description='Postavite svoje turističke aranžmane sa detaljnim opisima, cenama i fotografijama.'
                    icon={<AutoStoriesIcon />}
                />
                <StepCard
                    step={4}
                    title='Prodaja'
                    description='Vaše ponude postaju dostupne desetinama hiljada potencijalnih kupaca.'
                    icon={<TrendingUpIcon />}
                />
            </div>
        </section>
    )
}

function PartnershipTermsSection() {
    return (
        <section>
            <SectionTitle
                title='Uslovi Partnerstva'
                description='Jednostavni zahtevi za uspešnu saradnju sa našom platformom'
            />
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-10'>
                <RequirementCard
                    icon={<StarIcon fontSize='large' />}
                    title='Profesionalizam'
                    description='Ispunjavanje svih ugovornih obaveza prema klijentima i platformi'
                />
                <RequirementCard
                    icon={<BalanceIcon fontSize='large' />}
                    title='Ažurne Cene'
                    description='Cene moraju biti iste kao na Vašim kanalima'
                />
                <RequirementCard
                    icon={<MonetizationOnIcon fontSize='large' />}
                    title='Fer Provizija'
                    description='Plaćanje provizije od 9% po ostvarenoj rezervaciji kroz platformu'
                />
            </div>
        </section>
    )
}

function TestimonialsSection() {
    return (
        <section>
            <SectionTitle
                title='Šta Kažu Naši Partneri?'
                description='Rezultati naših partnera govore umesto nas'
            />
            <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-10'>
                <TestimonialCard
                    quote='Pick and Travel je revolucionirao naš biznis. U prva tri meseca saradnje povećali smo rezervacije za 200%. Platforma je jednostavna za korišćenje i klijenti su zadovoljni.'
                    author='Marko Petrović'
                    company='Adriatic Travel, Novi Sad'
                    rating={5}
                />
                <TestimonialCard
                    quote='Konačno platforma koja pojednostavljuje umesto komplikuje poslovanje. Najbolji sistem za upravljanje oglasima koji sam videla. Platforma proverava uplate i otkazivanja i obaveštava nas o svemu.'
                    author='Ana Milić'
                    company='Balkan Tours, Beograd'
                    rating={5}
                />
                <TestimonialCard
                    quote='Pick and Travel je konačno dao šansu agencijama da se izbore sa Booking-om i manjim agencijama da dobiju vidljivost. Jedno mesto za sve oglase, ovo je bilo potrebano idustriji odavno.'
                    author='Živorad Vasić'
                    company='Felix Travel, Beograd'
                    rating={5}
                />
            </div>
        </section>
    )
}

function CallToActionSection() {
    return (
        <section>
            <div className='max-w-5xl mx-auto text-center bg-primary-gradient text-white p-12 rounded'>
                <h2 className='text-3xl lg:text-4xl font-bold mb-7'>Povećajte Svoju Prodaju Odmah!</h2>
                <p className='text-lg max-w-3xl mx-auto'>
                    Pridružite se stotinama turističkih agencija koje već koriste Pick and Travel
                    za povećanje svojih prihoda i širenje klijentele.
                </p>

                <a href='mailto:info@runotech.com' className='my-12 mx-auto block w-fit'>
                    <Button className='!bg-none !bg-white !text-primary'>
                        <div className='flex items-center gap-1'>
                            Kontaktirajte Nas
                            <EmailIcon />
                        </div>
                    </Button>
                </a>

                <p className='text-lg '>
                    Pošaljite nam <strong>licencu</strong> i <strong>link ka sajtu</strong> (ukoliko imate) Vaše agencije i mi ćemo Vas kontaktirati u najkraćem roku.
                </p>
            </div>
        </section>
    )
}

function FAQSection() {
    return (
        <section>
            <SectionTitle
                title='Često Postavljena Pitanja'
                description='Odgovori na najčešća pitanja o našoj platformi i saradnji'
            />
            <div className='space-y-6 max-w-4xl mx-auto'>
                <FAQItem
                    question='Da li postoje početni troškovi za registraciju?'
                    answer='Ne, registracija i postavljanje profila su potpuno besplatni. Plaćate samo proviziju kada ostvarite prodaju kroz našu platformu.'
                />
                <FAQItem
                    question='Koliko vremena treba da se postavim na platformu?'
                    answer='Proces od potpisivanja ugovora do prve objavljene ponude traje 1-2 dana.'
                />
                <FAQItem
                    question='Kako funkcionišu plaćanja?'
                    answer='Klijenti plaćaju direktno vama. Mi ne zadržavamo sredstva - samo naplaćujemo dogovorenu proviziju mesečno na osnovu ostvarenih rezervacija.'
                />
                <FAQItem
                    question='Da li mogu kontrolisati koje ponude su vidljive?'
                    answer='Apsolutno! Imate punu kontrolu nad svojim ponudama - možete ih dodavati, uklanjati ili menjati u bilo kom trenutku kroz vaš admin panel.'
                />
                <FAQItem
                    question='Da li se provizija naplaćuje ako kupac otkaže?'
                    answer='Ne! Ukoliko kupcu vraćate 100% novca nazad, provizija se ne naplaćuje.'
                />
                <FAQItem
                    question='Da li se provizija naplaćuje ako agencija otkaže?'
                    answer='Da! Ovo je situacija koju želimo da izbegnemo kako bi zaštitili kupce.'
                />
            </div>
        </section>
    )
}

function HeroFeature({ count, label, description }: { count: number; label: string; description: string }) {
    return (
        <div className='text-center p-6 bg-white rounded border hover:shadow-hover transition-all duration-300'>
            <div className='text-4xl font-bold text-primary mb-2'>
                <AnimatedCounter target={count} />
            </div>
            <div className='text-sm font-bold mb-2.5'>{label}</div>
            <div className='w-8 h-[3px] bg-primary-gradient rounded-full mx-auto mb-3' />
            <p className='text-faint leading-relaxed tracking-wide'>{description}</p>
        </div>
    )
}

function SectionTitle({ title, description, className }: { title: string, description: string, className?: string }) {
    return (
        <div className={`text-center mb-12 ${className}`}>
            <h2 className='text-3xl lg:text-4xl font-bold mb-4'>{title}</h2>
            <p className='leading-normal tracking-wide text-faint max-w-2xl mx-auto'>{description}</p>
        </div>
    )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
    return (
        <div className='text-center p-6 bg-white rounded border hover:shadow-hover transition-all duration-200 ease-linear group'>
            <div className='mb-4 flex justify-center group-hover:scale-110 transition-transform duration-200 ease-linear will-change-transform text-primary'>
                {icon}
            </div>
            <h3 className='text-xl font-semibold mb-2'>{title}</h3>
            <p className='text-faint leading-relaxed tracking-wide'>{description}</p>
        </div>
    )
}

function StepCard({ step, title, description, icon }: { step: number; title: string; description: string; icon: React.ReactNode }) {
    return (
        <div className='text-center'>
            <div className='relative mb-6 flex justify-center'>
                <div className='group p-6 bg-primary-gradient rounded-full text-white'>
                    <div className='group-hover:scale-110 transition-all duration-200 ease-linear'>
                        {icon}
                    </div>
                </div>
                <div className='absolute -top-2 right-4 w-8 h-8 bg-highlight rounded-full flex items-center justify-center text-white font-bold text-sm'>
                    {step}
                </div>
            </div>
            <h3 className='text-2xl font-semibold mb-4'>{title}</h3>
            <p className='text-faint leading-relaxed tracking-wide'>{description}</p>
        </div>
    )
}

function RequirementCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
    return (
        <div className='text-center p-6 bg-white rounded border hover:shadow-hover transition-all duration-200 ease-linear group border-border-faint'>
            <div className='mb-4 flex justify-center group-hover:scale-110 transition-transform duration-200 ease-linear will-change-transform text-primary'>
                {icon}
            </div>
            <h3 className='text-xl font-semibold mb-2'>{title}</h3>
            <p className='text-faint leading-relaxed tracking-wide'>{description}</p>
        </div>
    )
}

function TestimonialCard({ quote, author, company, rating }: { quote: string, author: string, company: string, rating: number }) {
    return (
        <div className='bg-white py-6 px-7 rounded border hover:shadow-hover transition-all duration-300 space-y-4 flex flex-col justify-between'>
            <div className='flex'>
                {Array.from({ length: rating }).map((_, i) => (
                    <span key={i} className='text-yellow-400 text-xl leading-none'>⭐</span>
                ))}
            </div>
            <p className='text-faint italic text-base tracking-wide leading-relaxed'>&ldquo;{quote}&rdquo;</p>
            <div>
                <p className='font-semibold text-lg mb-0.5'>{author}</p>
                <p className='text-faint'>{company}</p>
            </div>
        </div>
    )
}

function FAQItem({ question, answer }: { question: string, answer: string }) {
    return (
        <div className='bg-white px-7 py-6 rounded border hover:shadow-hover transition-all duration-300'>
            <h3 className='text-xl font-semibold mb-3'>{question}</h3>
            <p className='text-faint leading-relaxed tracking-wide'>{answer}</p>
        </div>
    )
}