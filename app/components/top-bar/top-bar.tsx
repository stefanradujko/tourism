import Link from 'next/link'
import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import NextImage from 'next/image'
import Profile from '@/app/components/top-bar/profile/profile'
import MobileDropdown from './mobile-dropdown/mobile-dropdown'

export default function TopBar() {
    return (
        <header className='site-header' role='banner'>
            <nav aria-label='Glavni meni' className='relative h-full w-full z-20'>
                <ul className='group/topbar flex h-full bg-[url("/proprietery/top-bar.jpg")] bg-cover bg-center shadow drop-shadow-faint'>
                    <Item>
                        <Link href='/' className='h-full flex items-center justify-center drop-shadow'>
                            <NextImage src='/proprietery/logo.svg' alt='Logo' width={45} height={45} />
                        </Link>
                    </Item>
                    <Item className='sm:hidden'>
                        <MobileDropdown />
                    </Item>
                    <Item className='hidden sm:block'>
                        <Link href='/pages/agencies' className='h-full w-full flex items-center justify-center drop-shadow group-hover/button:drop-shadow-faint'>
                            Agencije
                        </Link>
                    </Item>
                    <Item className='hidden sm:block'>
                        <Link href='/pages/summer' className='h-full w-full flex items-center justify-center drop-shadow group-hover/button:drop-shadow-faint'>
                            Letovanje
                        </Link>
                    </Item>
                    <div className='hidden sm:block col-span-auto flex-grow'>
                    </div>
                    <Item>
                        <Suspense>
                            <Profile />
                        </Suspense>
                    </Item>
                </ul>
                <div className='hidden sm:block absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-50'>
                    <Suspense>
                        <SearchBar />
                    </Suspense>
                </div>
            </nav>
        </header>
    )
}

function Item({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <li className={`h-full group-hover/topbar:bg-primary group/button relative hover:!bg-white hover:text-primary transition-colors duration-300 ease-in font-extrabold text-xl text-white flex-none w-1/3 sm:w-[15%] lg:w-[10%] 2xl:w-1/12 ${className}`}>
            <span className='absolute bottom-0 left-0 w-0 h-1 bg-primary transition-all duration-1000 group-hover/button:w-full' aria-hidden='true' />
            {children}
        </li>
    )
}