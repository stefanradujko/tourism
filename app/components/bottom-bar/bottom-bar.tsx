import Link from 'next/link'
import MailIcon from '@mui/icons-material/Mail'
import InstagramIcon from '@mui/icons-material/Instagram'
import Underline from '@/app/components/ui/underline'
import PhoneIcon from '@mui/icons-material/Phone'

export default function BottomBar() {
    return (
        <footer className='w-full h-full bg-gradient-to-t from-[#1a1a22] via-[#272730] to-[#373746] p-12 grid items-center justify-items-center gap-10 text-center sm:text-left text-white'>
            <nav className='grid sm:grid-cols-3 gap-8 sm:gap-20 xl:gap-36 font-medium tracking-[0.015em]' aria-label='Navigacija u podnožju sajta'>
                <section className='flex flex-col gap-4 items-center sm:items-start'>
                    <Title>O NAMA</Title>
                    <div className='flex items-center gap-1.5'>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src='/proprietery/company_logo.png' alt='Runo Technologies logo' className='h-10 -mb-1' />
                        <span>Runo Technologies</span>
                    </div>
                    <div className='flex items-center gap-1.5'>
                        <PhoneIcon className='bg-primary rounded-full p-1' />
                        <BottomBarLink href='tel:+381607071019' className='inline'>+381 60 707 1019</BottomBarLink>
                    </div>
                    <div className='flex items-center gap-1.5'>
                        <MailIcon className='bg-primary rounded-full p-1' />
                        <BottomBarLink href='mailto:info@runotech.com' className='inline'>info@runotech.com</BottomBarLink>
                    </div>
                    <div className='flex gap-4' aria-label='Linkovi društvenih mreža'>
                        <BottomBarLink href='https://www.instagram.com/pick.and.travel' className='inline'>
                            <InstagramIcon style={{ fontSize: 35 }} className='rounded p-[3px] bg-gradient-to-br from-purple-600 via-pink-500 to-yellow-400 text-white hover:opacity-90' />
                        </BottomBarLink>
                        <BottomBarLink href='https://www.tiktok.com/@pick.and.travel' className='inline'>
                            <TikTokIcon className='rounded p-1.5 bg-black text-white hover:opacity-90 w-[35px] h-[35px]' />
                        </BottomBarLink>
                    </div>
                </section>
                <section className='flex flex-col gap-4 items-center sm:items-start'>
                    <Title>PONUDE</Title>
                    <BottomBarLink href='/pages/offers/summer' icon={<Icon />}>Leto 2026.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/winter' icon={<Icon />}>Zima 2026.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/new-year' icon={<Icon />}>Nova Godina 2026.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/europe' icon={<Icon />}>Evropa 2026.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/world-wide' icon={<Icon />}>Daleka Putovanja 2026.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/cruise' icon={<Icon />}>Krstarenja 2026.</BottomBarLink>
                </section>
                <section className='flex flex-col gap-4 items-center sm:items-start'>
                    <Title>INFORMACIJE</Title>
                    <BottomBarLink href='/pages/legal/terms-and-conditions' icon={<Icon />}>Uslovi korišćenja</BottomBarLink>
                    <BottomBarLink href='/pages/legal/privacy-policy' icon={<Icon />}>Politika privatnosti</BottomBarLink>
                    <BottomBarLink href='/pages/legal/for-agencies' icon={<Icon />}>Za agencije</BottomBarLink>
                </section>
            </nav>
            <div className='mb-14 sm:mb-0' role='contentinfo'>
                Copyright © 2025 Runo Technologies. Sva prava zadržana.
            </div>
        </footer>
    )
}

function Title({ children }: { children: React.ReactNode }) {
    return (
        <div className='font-bold text-white text-base drop-shadow w-fit mx-auto sm:mx-0'>
            <h2>{children}</h2>
            <Underline />
        </div>
    )
}

function BottomBarLink({ children, icon, href, className }: { children: React.ReactNode, icon?: React.ReactNode, href: string, className?: string }) {
    return (
        <span className='flex items-center gap-2'>
            {icon && icon}
            <Link href={href} className={`hover:underline hover:text-blue-600 block ${className}`}>
                {children}
            </Link>
        </span>
    )
}

function Icon() {
    return (
        <span className='w-2 h-2 bg-primary rounded-full' />
    )
}

function TikTokIcon({ style, className }: { style?: React.CSSProperties, className?: string }) {
    return (
        <svg
            style={style}
            className={className}
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
    )
}
