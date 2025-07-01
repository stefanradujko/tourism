import Link from 'next/link'
import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import Profile from '@/app/components/top-bar/profile/profile'
import Dropdown from '@/app/components/top-bar/dropdown/dropdown'
import { MovingUnderline } from '@/app/components/ui/underline'

export default function TopBar() {
    return (
        <header className='site-header' role='banner'>
            <nav aria-label='Glavni meni' className='relative h-full w-full z-20'>
                <ul className='flex h-full bg-[url("/proprietery/top_bar_mobile.jpg")] sm:bg-[url("/proprietery/top_bar.jpg")] bg-cover bg-center shadow'>
                    <Item>
                        <Link href='/' className='h-full flex items-center justify-center drop-shadow hover:scale-110 active:scale-100 transition-all duration-150 ease-linear'>
                            <img src='/proprietery/logo.png' alt='Logo' className='h-14' />
                        </Link>
                    </Item>
                    <Item>
                        <Dropdown />
                    </Item>
                    <Item className='hidden md:block'>
                        <Link href='/pages/agencies' className='h-full flex items-center justify-center drop-shadow'>
                            <div className='relative'>
                                Agencije
                                <MovingUnderline />
                            </div>
                        </Link>
                    </Item>
                    <div className='hidden md:block col-span-auto flex-grow'>
                    </div>
                    <Item>
                        <Suspense>
                            <Profile />
                        </Suspense>
                    </Item>
                </ul>
                <div className='hidden lg:block absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-50'>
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
        <li className={`relative h-full group/button font-extrabold text-xl tracking-wide text-white flex-none w-1/3 md:w-[15%] lg:w-[10%] 2xl:w-1/12 ${className}`}>
            {children}
        </li>
    )
}