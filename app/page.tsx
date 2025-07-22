import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import PersonIcon from '@mui/icons-material/Person'
import Link from 'next/link'
import BottomBar from '@/app/components/bottom-bar/bottom-bar'
import Tooltip from '@/app/components/ui/tooltip'
import AnimatedCounter from '@/app/components/ui/animated-counter'

export default function Home() {
  return (
    <main>
      <div className='relative h-screen'>
        <BackgroundVideo />
        <Header />
        <Midsection />
      </div>
      <div>
        <BottomBar />
      </div>
    </main>
  )
}

function BackgroundVideo() {
  return (
    <div className='absolute inset-0'>
      <video
        className='absolute inset-0 w-full h-full object-cover'
        src='/proprietery/summer.mp4'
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

function Header() {
  return (
    <div className='relative z-20 p-5 md:p-10 xl:p-12 flex justify-between items-start'>
      <img
        src='/proprietery/logo.png'
        alt='Pick and Travel Logo'
        className='h-14 md:h-20 drop-shadow'
      />
      <LoginButton />
    </div>
  )
}

function Midsection() {
  return (
    <div className='absolute inset-0 z-10 flex flex-col items-center justify-center gap-8 sm:gap-14 xl:gap-20 px-6 h-full'>
      <div className='text-center space-y-2 sm:space-y-4'>
        <Title />
        <Subtitle />
      </div>
      <div className='z-50'>
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>
      <Features />
    </div>
  )
}

function Title() {
  return (
    <h1 className='mt-7 text-5xl md:text-8xl xl:text-9xl font-extrabold text-center text-white drop-shadow'>
      Pick
      <span className='block sm:inline text-3xl md:text-5xl lg:text-7xl'> and </span>
      Travel
    </h1>
  )
}

function Subtitle() {
  return (
    <p className='text-lg md:text-2xl text-white font-bold text-center drop-shadow'>
      Izaberite putovanje agencijom brže i lakše nego ikad
    </p>
  )
}

function Features() {
  return (
    <div className='flex flex-wrap justify-center gap-6 lg:gap-10'>
      <FeatureItem label='AGENCIJA' count={50} />
      <FeatureItem label='PONUDA' count={2000} />
    </div>
  )
}

function FeatureItem({ label, count }: { label: string; count: number }) {
  return (
    <div className='relative overflow-hidden'>
      <div className='absolute inset-0 bg-white/15 rounded backdrop-blur-md border border-white/25' />

      <div className='relative px-6 py-4 sm:px-8 sm:py-6 flex flex-col items-center text-center space-y-2'>
        <div className='text-2xl sm:text-3xl xl:text-4xl font-black text-white drop-shadow w-20 sm:w-28 flex items-center justify-center'>
          <AnimatedCounter target={count} />
          <span className='text-xl sm:text-2xl xl:text-3xl'>+</span>
        </div>

        <div className='text-sm sm:text-base xl:text-lg font-bold text-white drop-shadow tracking-wide'>
          {label}
        </div>

        <div className='w-8 h-0.5 bg-primary rounded-full' />
      </div>
    </div>
  )
}

function LoginButton() {
  return (
    <Link
      href='/pages/auth/login'
      className='group relative'
      aria-label='Login to your account'
    >
      <button className='p-3 sm:p-4 rounded-full bg-white/15 backdrop-blur-md text-white shadow border border-white/25 group-hover:bg-white/25 transition-all duration-100 ease-linear'>
        <div className='sm:group-hover:scale-105 sm:group-active:scale-95 transition-all duration-100 ease-linear'>
          <PersonIcon />
        </div>
      </button>
      <Tooltip position='center' ariaLabel='Login to your account' >
        Login
      </Tooltip>
    </Link>
  )
}