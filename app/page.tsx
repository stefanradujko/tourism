import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import EuroIcon from '@mui/icons-material/Euro'
import BottomBar from '@/app/components/bottom-bar/bottom-bar'
import AnimatedCounter from '@/app/components/ui/animated-counter'
import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff'
import SearchIcon from '@mui/icons-material/Search'
import StarIcon from '@mui/icons-material/Star'
import EventIcon from '@mui/icons-material/Event'
import VerifiedIcon from '@mui/icons-material/Verified'
import ScrollIndicator from '@/app/components/ui/scroll-indicator'
import TopBar from './components/top-bar/top-bar'
import DestinationButtons from '@/app/components/ui/destination-buttons'

export default function Home() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <PopularDestinationsSection />
      <HowItWorksSection />
      <BottomBar />
    </main>
  )
}

function BackgroundVideo() {
  return (
    <div className='absolute inset-0'>
      <video
        className='absolute inset-0 w-full h-full object-cover'
        src='/proprietery/new_year.mp4'
        autoPlay
        loop
        muted
        playsInline
        aria-hidden='true'
      />
      <div className='absolute inset-0 bg-faint-gradientblack/20 to-black/30' />
    </div>
  )
}

function HeroSection() {
  return (
    <div className='h-screen grid grid-rows-[80px_auto] sm:grid-rows-[100px_auto]'>
      <TopBar hasSearchBar={false} />
      <div className='relative flex flex-col items-center justify-center gap-10 sm:gap-16 xl:gap-24 xl:pt-10 px-6'>
        <BackgroundVideo />
        <div className='text-center space-y-5 sm:space-y-8'>
          <Title />
          <Subtitle />
          <div className='w-32 h-1 bg-primary-gradient rounded-full mx-auto opacity-80' />
        </div>
        <Suspense>
          <SearchBar />
        </Suspense>
        <HeroFeatures />
        <ScrollIndicator />
      </div>
    </div>
  )
}

function Title() {
  return (
    <div className='relative'>
      <h1 className='text-5xl sm:text-7xl lg:text-8xl xl:text-9xl font-black text-center drop-shadow leading-none bg-primary-gradient text-transparent bg-clip-text'>
        Pick
        <span className='block sm:inline text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold mx-3'>
          and
        </span>
        Travel
      </h1>
      <div className='absolute inset-0 blur-3xl opacity-15 bg-gradient-to-r from-primary via-white to-primary -z-10' />
    </div>
  )
}

function Subtitle() {
  return (
    <p className='text-lg sm:text-xl md:text-2xl text-white font-extrabold text-center drop-shadow'>
      Izaberite putovanje agencijom brže i lakše nego ikad
    </p>
  )
}

function HeroFeatures() {
  return (
    <div className='hidden sm:flex flex-wrap justify-center gap-6 lg:gap-10'>
      <FeatureItem label='AGENCIJA' count={50} />
      <FeatureItem label='PONUDA' count={2000} />
      <FeatureItem label='ZEMALJA' count={20} />
    </div>
  )
}

function FeatureItem({ label, count }: { label: string; count: number }) {
  return (
    <div className='relative overflow-hidden'>
      <div className='absolute inset-0 bg-white/15 rounded backdrop-blur-md border border-white/25' />

      <div className='relative px-6 py-4 sm:px-8 sm:py-6 flex flex-col items-center text-center space-y-2'>
        <div className='text-2xl sm:text-3xl font-extrabold text-white drop-shadow w-20 sm:w-28 flex items-center justify-center'>
          <AnimatedCounter target={count} />
          <span>+</span>
        </div>

        <div className='text-sm sm:text-base xl:text-lg font-bold text-white drop-shadow opacity-95'>
          {label}
        </div>

        <div className='w-8 h-[3px] bg-primary rounded-full' />
      </div>
    </div>
  )
}

function FeaturesSection() {
  return (
    <section className='py-16 lg:py-24 bg-faint-gradient'>
      <div className='max-w-7xl mx-auto px-6'>
        <div className='text-center mb-16'>
          <h2 className='text-4xl lg:text-5xl font-bold mb-4'>
            Zašto Pick and Travel?
          </h2>
          <p className='text-lg text-faint max-w-2xl mx-auto tracking-wide'>
            Nudimo jedinu platformu za pretragu i rezervaciju agencijskih putovanja
          </p>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'>
          <FeatureCard
            icon={<SearchIcon fontSize='large' />}
            title='Lako Pretraživanje'
            description='Pretražite hiljade ponuda svih agencija na jednom mestu'
          />
          <FeatureCard
            icon={<EuroIcon fontSize='large' />}
            title='Ista Cena'
            description='Ponude imaju istu cenu i popuste kao u agencijama, bez dodatnih troškova'
          />
          <FeatureCard
            icon={<EventIcon fontSize='large' />}
            title='Instant Rezervacija'
            description='Rezervišite putovanje u samo nekoliko klikova, bez odlaska u agenciju'
          />
          <FeatureCard
            icon={<FlightTakeoffIcon fontSize='large' />}
            title='Svi Tipovi Putovanja'
            description='Od letovanja do zimovanja, krstarenja i dalekih putovanja'
          />
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className='text-center p-6 bg-white rounded shadow hover:shadow-hover transition-all duration-200 ease-linear group'>
      <div className='mb-4 flex justify-center group-hover:scale-110 transition-transform duration-200 ease-linear will-change-transform text-primary'>
        {icon}
      </div>
      <h3 className='text-xl font-semibold mb-2'>{title}</h3>
      <p className='text-faint leading-relaxed tracking-wide'>{description}</p>
    </div>
  )
}

function PopularDestinationsSection() {
  const newYearStartDate = dayjs(new Date() > new Date('2025-12-29') ? new Date() : '2025-12-29').format('YYYY-MM-DD')
  const newYearEndDate = dayjs('2025-12-31').format('YYYY-MM-DD')
  const newYearBaseUrl = `/pages/search-results?startDate=${newYearStartDate}&endDate=${newYearEndDate}&numAdults=2&children=`

  const winterStartDate = dayjs(new Date() > new Date('2025-12-01') ? new Date() : '2025-12-01').format('YYYY-MM-DD')
  const winterEndDate = dayjs('2026-03-15').format('YYYY-MM-DD')
  const winterBaseUrl = `/pages/search-results?startDate=${winterStartDate}&endDate=${winterEndDate}&numAdults=2&children=`

  const destinations = [
    new ImageGridOption('/proprietery/czech_new_year.jpg', 'Češka Nova Godina', `${newYearBaseUrl}&location=Češka`),
    new ImageGridOption('/proprietery/italy_new_year.jpg', 'Italija Nova Godina', `${newYearBaseUrl}&location=Italija`),
    new ImageGridOption('/proprietery/austria_winter.jpg', 'Austrija Zimovanje', `${winterBaseUrl}&location=Austrija`),
  ]

  return (
    <section className='py-16 lg:py-24 bg-white'>
      <div className='max-w-7xl mx-auto px-6 space-y-16'>
        <div className='text-center'>
          <h2 className='text-4xl lg:text-5xl font-bold mb-4 w-fit mx-auto'>
            Popularne Destinacije
          </h2>
          <p className='text-lg text-faint max-w-2xl mx-auto tracking-wide'>
            Otkrijte najtraženije destinacije za Vaše sledeće putovanje
          </p>
        </div>
        <ImageGrid images={destinations} />
        <DestinationButtons />
      </div>
    </section>
  )
}

function HowItWorksSection() {
  return (
    <section className='py-16 lg:py-24 bg-gradient-to-br from-secondary to-white'>
      <div className='max-w-7xl mx-auto px-6'>
        <div className='text-center mb-16'>
          <h2 className='text-4xl lg:text-5xl font-bold mb-4'>
            Kako Funkcioniše?
          </h2>
          <p className='text-lg text-faint max-w-2xl mx-auto tracking-wide'>
            Rezervišite putovanje u samo tri koraka
          </p>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12'>
          <StepCard
            step={1}
            title='Pretražite'
            description='Unesite destinaciju, najraniji datum i broj putnika. Naš sistem će prikazati odgovarajuće ponude.'
            icon={<SearchIcon />}
          />
          <StepCard
            step={2}
            title='Izaberite'
            description='Filtrirajte ponude po vašim preferencama i odaberite  smeštaj, sobu i prevoz koji želite.'
            icon={<StarIcon />}
          />
          <StepCard
            step={3}
            title='Rezervišite'
            description='Rezervišite bez čekanja i platite brzo i lako skeniranjem QR koda.'
            icon={<VerifiedIcon />}
          />
        </div>
      </div>
    </section>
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

