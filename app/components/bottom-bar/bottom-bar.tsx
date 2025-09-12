import Link from 'next/link'
import MailIcon from '@mui/icons-material/Mail'
import InstagramIcon from '@mui/icons-material/Instagram'
import FacebookIcon from '@mui/icons-material/Facebook'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import Underline from '@/app/components/ui/underline'

export default function BottomBar() {
    return (
        <footer className='w-full h-full bg-gradient-to-t from-[#1a1a22] via-[#272730] to-[#373746] p-12 grid items-center justify-items-center gap-10 text-center sm:text-left text-white'>
            <nav className='grid sm:grid-cols-3 gap-8 sm:gap-20 xl:gap-36 font-medium tracking-[0.015em]' aria-label='Navigacija u podnožju sajta'>
                <section className='flex flex-col gap-4 items-center sm:items-start'>
                    <Title>O NAMA</Title>
                    <div className='flex items-center gap-1.5'>
                        <img src='/proprietery/company_logo.png' alt='Runo Technologies logo' className='h-10 -mb-1' />
                        <span>Runo Technologies</span>
                    </div>
                    <div className='flex items-center gap-1.5'>
                        <MailIcon className='bg-primary rounded-full p-1' />
                        <BottomBarLink href='mailto:info@runotech.com' className='inline'>info@runotech.com</BottomBarLink>
                    </div>
                    <div className='flex gap-4' aria-label='Linkovi društvenih mreža'>
                        <BottomBarLink href='https://www.instagram.com/runotech' className='inline'>
                            <InstagramIcon style={{ fontSize: 35 }} className='text-red-700 hover:text-red-600' />
                        </BottomBarLink>
                        <BottomBarLink href='https://www.facebook.com/runotech' className='inline'>
                            <FacebookIcon style={{ fontSize: 38 }} className='text-blue-700 hover:text-blue-600' />
                        </BottomBarLink>
                        <BottomBarLink href='https://www.linkedin.com/company/runotech' className='inline'>
                            <LinkedInIcon style={{ fontSize: 39 }} className='text-blue-600 hover:text-blue-500' />
                        </BottomBarLink>
                    </div>
                </section>
                <section className='flex flex-col gap-4 items-center sm:items-start'>
                    <Title>PONUDE</Title>
                    <BottomBarLink href='/pages/offers/summer' icon={<Icon />}>Leto 2025.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/winter' icon={<Icon />}>Zima 2025.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/europe' icon={<Icon />}>Evropa 2025.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/world-wide' icon={<Icon />}>Daleka Putovanja 2025.</BottomBarLink>
                    <BottomBarLink href='/pages/offers/cruise' icon={<Icon />}>Krstarenja 2025.</BottomBarLink>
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