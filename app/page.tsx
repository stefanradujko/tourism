import { Suspense } from 'react'
import SearchBar from '@/app/components/search-bar/search-bar'

export default function Home() {
  return (
    <div className='relative h-screen grid bg-[url("../public/home1.jpg")] bg-fixed bg-cover'>
      <div className='justify-self-center self-center z-20'>
        <Suspense>
          <SearchBar />
        </Suspense>
      </div>
    </div>
  );
}
