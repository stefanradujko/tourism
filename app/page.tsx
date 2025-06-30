import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import PersonIcon from '@mui/icons-material/Person'
import Link from 'next/link'

export default function Home() {
  return (
    <div className='relative h-screen grid grid-rows-3 justify-items-center gap-10 sm:gap-5'>
      <video
        className='absolute top-0 left-0 w-full h-full object-cover z-0'
        src='/proprietery/summer.mp4'
        autoPlay
        loop
        muted
        playsInline
        aria-hidden='true'
      />
      <Link href='/pages/auth/login' className='absolute top-6 right-6 md:top-10 md:right-10 z-10 p-2.5 rounded-full bg-primary hover:bg-highlight shadow transition-all duration-200 text-white' aria-label='Login'>
        <PersonIcon />
      </Link>
      <div className='self-end px-8 flex items-center gap-5 z-20'>
        <img src='/proprietery/logo.png' alt='logo' className='absolute top-4 left-4 lg:static h-14 md:h-20 lg:h-32' />
        <h1 className='mt-7 text-5xl sm:text-8xl font-extrabold text-center text-white drop-shadow'>
          Pick
          <span className='text-3xl sm:text-6xl'>
            <br className='sm:hidden' /> and <br className='sm:hidden' />
          </span>
          Travel
        </h1>
      </div>
      <div className='z-20 px-16 self-center'>
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>
    </div>
  )
}
