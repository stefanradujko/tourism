import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'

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
      <div className='justify-self-center self-center z-20'>
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>
    </div>
  );
}
