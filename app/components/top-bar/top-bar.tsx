import Link from 'next/link'
import SearchBar from '@/app/components/search-bar/search-bar'
import { Suspense } from 'react'
import Profile from '@/app/components/top-bar/profile/profile'
import Dropdown from '@/app/components/top-bar/dropdown/dropdown'
import { MovingUnderline } from '@/app/components/ui/underline'

export default function TopBar({ hasSearchBar = true }: { hasSearchBar?: boolean }) {
    return (
        <header className='site-header' role='banner'>
            <nav aria-label='Glavni meni' className='relative h-full w-full z-50 bg-white border-b shadow-sm sm:flex items-center justify-evenly'>
                <Logo className='hidden sm:flex' />
                <div className={`hidden ${hasSearchBar ? 'xl:block mt-20' : ''}`}>
                    <Suspense>
                        <SearchBar />
                    </Suspense>
                </div>
                <div className='h-full flex items-center justify-evenly sm:gap-12'>
                    <Logo className='block sm:hidden' />
                    <NavItem>
                        <Dropdown />
                    </NavItem>
                    <NavItem>
                        <Link href='/pages/agencies' className='h-full flex items-center justify-center group'>
                            <div className='relative'>
                                Agencije
                                <MovingUnderline />
                            </div>
                        </Link>
                    </NavItem>
                    <NavItem>
                        <Suspense fallback='Login'>
                            <Profile />
                        </Suspense>
                    </NavItem>
                </div>

            </nav>
        </header>
    )
}

function NavItem({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={`h-full flex items-center justify-center group/button text-lg font-medium ${className}`}>
            {children}
        </div>
    )
}

function Logo({ className }: { className?: string }) {
    return (
        <Link href='/' className={`xl:w-[296px] flex justify-center items-center gap-3 group relative ${className}`}>
            <div className='absolute inset-0 bg-white/10 rounded opacity-0 transition-opacity duration-150 ease-linear group-hover:opacity-100' />
            <div className='rounded bg-primary-gradient p-2'>
                <img src='/proprietery/logo.png' alt='Logo' className='h-10' />
            </div>
            <div className='hidden xl:block text-xl font-bold bg-primary-gradient bg-clip-text text-transparent'>
                Pick and Travel
            </div>
        </Link>
    )
}