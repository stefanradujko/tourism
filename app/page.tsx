import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import PersonIcon from '@mui/icons-material/Person'
import Link from 'next/link'

export default function Home() {
  return (
    <div className='relative h-screen grid'>
      <video
        className='absolute top-0 left-0 w-full h-full object-cover z-0'
        src='/proprietery/summer.mp4'
        autoPlay
        loop
        muted
        playsInline
        aria-hidden='true'
      />
      <Link href='/pages/auth/login' className='absolute top-7 right-7 z-10 p-2 rounded-full bg-primary hover:bg-highlight shadow transition-all duration-200 text-white' aria-label='Login'>
        <PersonIcon />
      </Link>
      <div className='justify-self-center self-center z-20'>
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>
    </div>
  );
}
