import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import PersonIcon from '@mui/icons-material/Person'
import Link from 'next/link'
import BottomBar from '@/app/components/bottom-bar/bottom-bar'
import Tooltip from '@/app/components/ui/tooltip'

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
      <div className='absolute inset-0 bg-gradient-to-br from-black/20 to-black/30' />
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
    <div className='absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 sm:gap-14 xl:gap-20 px-6 h-full'>
      <div className='text-center space-y-2 sm:space-y-4'>
        <Title />
        <Subtitle />
      </div>
      <Suspense>
        <SearchBar />
      </Suspense>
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
    <div className='flex flex-wrap justify-center gap-3 md:gap-5 xl:gap-7'>
      <FeatureItem label='Instant Rezervisanje' />
      <FeatureItem label='First i Last Minute' />
      <FeatureItem label='50+ Agencija' />
      <FeatureItem label='2000+ Ponuda' />
    </div>
  )
}

function FeatureItem({ label }: { label: string }) {
  return (
    <div className='flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3 py-2 sm:px-4 rounded-full shadow border border-white/25 text-white font-bold tracking-wide text-sm sm:text-base'>
      <span className='w-2 h-2 bg-primary rounded-full' aria-hidden='true'></span>
      <span className='drop-shadow'>{label}</span>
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
      <button className='p-3 sm:p-4 rounded-full bg-white/15 backdrop-blur-sm text-white shadow border border-white/25 group-hover:bg-white/25 group-hover:scale-105 active:group-hover:scale-100 transition-all duration-100 ease-linear'>
        <PersonIcon />
      </button>
      <Tooltip position='center' offset={2} ariaLabel='Login to your account' >
        Login
      </Tooltip>
    </Link>
  )
}