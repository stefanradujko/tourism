import Link from 'next/link'
import InstagramIcon from '@mui/icons-material/Instagram'
import FacebookIcon from '@mui/icons-material/Facebook'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import NextImage from 'next/image'
import Underline from '@/app/components/ui/underline'

export default function BottomBar() {
    return (
        <footer className='w-full h-full bg-gradient-to-t from-[#1a1a22] via-[#272730] to-[#373746] p-12 grid items-center justify-items-center gap-10 text-center sm:text-left text-white'>
            <nav className='grid sm:grid-cols-3 gap-8 sm:gap-20 font-medium tracking-[0.015em]' aria-label='Navigacija u podnožju sajta'>
                <section className='space-y-2'>
                    <Title>O NAMA</Title>
                    <div className='flex items-center gap-1.5'>
                        <NextImage src='/proprietery/company_logo.png' alt='Runo Technologies logo' width={30} height={30} />
                        <div>Runo Technologies</div>
                    </div>
                    <div>Mail: <BottomBarLink href='mailto:info@runotech.com' ariaLabel='Kontaktirajte nas putem e-pošte' className=' text-blue-600 inline'>info@runotech.com</BottomBarLink></div>
                    <div className='space-x-2' aria-label='Linkovi društvenih mreža'>
                        <BottomBarLink href='https://www.instagram.com/runotech' ariaLabel='Posetite naš Instagram profil' className='inline'>
                            <InstagramIcon style={{ fontSize: 35 }} className='text-red-700 hover:text-red-600' />
                        </BottomBarLink>
                        <BottomBarLink href='https://www.facebook.com/runotech' ariaLabel='Posetite našu Facebook stranicu' className='inline'>
                            <FacebookIcon style={{ fontSize: 38 }} className='text-blue-700 hover:text-blue-600' />
                        </BottomBarLink>
                        <BottomBarLink href='https://www.linkedin.com/company/runotech' ariaLabel='Posetite naš LinkedIn profil' className='inline'>
                            <LinkedInIcon style={{ fontSize: 39 }} className='text-blue-600 hover:text-blue-500' />
                        </BottomBarLink>
                    </div>
                </section>
                <section className='space-y-2'>
                    <Title>PONUDE</Title>
                    <BottomBarLink href='/letnja-ponuda' ariaLabel='Pregledajte letnje ponude'>Leto 2025.</BottomBarLink>
                    <BottomBarLink href='/zimska-ponuda' ariaLabel='Pregledajte zimske ponude'>Zima 2025.</BottomBarLink>
                    <BottomBarLink href='/krsarenja-2025' ariaLabel='Pregledajte krstarenja za 2025. godinu'>Krstarenja 2025.</BottomBarLink>
                    <BottomBarLink href='/kruzne-ture-2025' ariaLabel='Pregledajte kružne ture za 2025. godinu'>Kružne ture 2025</BottomBarLink>
                </section>
                <section className='space-y-2'>
                    <Title>INFORMACIJE</Title>
                    <BottomBarLink href='/uslovi-placanja' ariaLabel='Pregledajte uslove plaćanja'>Uslovi placanja</BottomBarLink>
                    <BottomBarLink href='/uslovi-korisenja' ariaLabel='Pregledajte uslove korišćenja'>Uslovi korišćenja</BottomBarLink>
                    <BottomBarLink href='/politika-privatnosti' ariaLabel='Pregledajte politiku privatnosti'>Politika privatnosti</BottomBarLink>
                    <BottomBarLink href='/za-agencije' ariaLabel='Informacije za agencije'>Za agencije</BottomBarLink>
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
        <div className='font-bold text-white drop-shadow mb-3 w-fit mx-auto sm:mx-0'>
            <h2>{children}</h2>
            <Underline />
        </div>
    )
}

function BottomBarLink({ children, href, ariaLabel, className }: { children: React.ReactNode, href: string, ariaLabel: string, className?: string }) {
    return (
        <Link href={href} className={`hover:underline hover:text-blue-600 block ${className}`} aria-label={ariaLabel}>
            {children}
        </Link>
    )
}
