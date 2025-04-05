import Link from 'next/link';
import SearchBar from '../search-bar/search-bar';
import { Suspense } from 'react';
import NextImage from 'next/image';
import Profile from '../profile/profile';

export default function TopBar() {
    return (
        <div className='relative h-full w-full'>
            <div className='group/topbar grid grid-cols-3 sm:grid-cols-12 h-full bg-[url("/proprietery/top-bar.jpg")] bg-cover shadow drop-shadow'>
                <Item>
                    <Link href='/' className='h-full flex items-center justify-center drop-shadow'>
                        <NextImage src='/proprietery/logo.svg' alt='Logo' width={45} height={45} />
                    </Link>
                </Item>
                <Item>
                    <Link href='/pages/agencies' className='h-full flex items-center justify-center drop-shadow'>
                        Agencije
                    </Link>
                </Item>
                <div className='hidden sm:block col-span-9'>
                </div>
                <Item>
                    <Suspense>
                        <Profile />
                    </Suspense>
                </Item>
            </div>
            <div className='hidden sm:block absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-50'>
                <Suspense>
                    <SearchBar />
                </Suspense>
            </div>
        </div>
    )
}

function Item({ children }: { children: React.ReactNode }) {
    return (
        <div className='h-full group-hover/topbar:bg-primary group/button relative hover:!bg-white hover:text-highlight transition-colors duration-300 ease-in font-extrabold text-xl text-white'>
            <span className='absolute bottom-0 left-0 w-0 h-1 bg-primary transition-all duration-1000 group-hover/button:w-full' />
            {children}
        </div>
    )
}