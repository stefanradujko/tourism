import PageTitle from "@/app/components/ui/page-title"

export default function PrivacyPolicyPage() {
    return (
        <div className='py-4 sm:py-6 xl:py-14 px-6 sm:px-10 xl:px-20 space-y-8 bg-white leading-relaxed'>
            <PageTitle title='Politika Privatnosti' description='Ova stranica vas obaveštava o našim politikama u vezi sa prikupljanjem i korišćenjem ličnih podataka kada koristite naš Servis.' />
            <Section title='1. Uvod'>
                <p>
                    Runo Technologies LLC (&quot;mi&quot;, &quot;nas&quot;, &quot;naša kompanija&quot;) sa sedištem u Wyoming-u, Sjedinjene Američke Države, kao rukovalac
                    podacima o ličnosti, upravlja Pick and Travel veb sajtom (u daljem tekstu: &quot;Servis&quot;).
                    Ova stranica vas obaveštava o našim politikama u vezi sa prikupljanjem, korišćenjem i
                    otkrivanjem ličnih podataka kada koristite naš Servis.
                </p>
                <p>
                    Prosleđujući nam svoje lične podatke i informacije Vi potvrđujete da prihvatate ovo
                    Obaveštenje i saglasni ste da možemo da prikupljamo, koristimo i otkrivamo Vaše lične
                    podatke na način opisan u ovom Obaveštenju. Ukoliko niste saglasni sa napred navedenim,
                    molimo da nam svoje lične podatke ne dostavljate.
                </p>
                <p>
                    Vaše podatke prikupljamo i obrađujemo isključivo u svrhu kvalitetnog pružanja naših
                    usluga, na zakonit, pošten i transparentan način. Obrađujemo samo one podatke koji su
                    nužni za pružanje pojedine usluge, vodeći računa o njihovoj primerenoj zaštiti.
                </p>
            </Section>

            <Section title='2. Definisanje i Ključne Informacije'>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li><strong>Servis:</strong> Pick and Travel veb sajt kojim upravlja Runo Technologies LLC</li>
                    <li><strong>Lični podaci:</strong> podaci o identifikovanoj ili identifikabilnoj fizičkoj osobi</li>
                    <li><strong>Kolačići:</strong> mali fajlovi smešteni na vašem uređaju</li>
                    <li><strong>Kontrolor podataka:</strong> Runo Technologies LLC</li>
                </ul>
            </Section>

            <Section title='3. Prikupljanje i Korišćenje Informacija'>
                <SubSection title='3.1 Vrste podataka koje prikupljamo' />
                <p className='mb-1'>Prikupljamo sledeće tipove ličnih podataka:</p>
                <ul className='list-disc pl-3.5 space-y-1 mb-4'>
                    <li><strong>Opšti identifikacioni i kontakt podaci:</strong> ime, prezime, adresa, broj telefona, e-mail adresa</li>
                    <li><strong>Podaci navedeni u Ugovoru o putovanju:</strong> destinacija, datumi putovanja, broj putnika, posebni zahtevi</li>
                    <li><strong>Finansijski podaci:</strong> informacije potrebne za obradu plaćanja i izdavanje računa</li>
                    <li><strong>Podaci o korišćenju sajta:</strong> kako koristite naš veb sajt i koje stranice posećujete</li>
                </ul>

                <SubSection title='3.2 Svrhe korišćenja podataka' className='mt-8' />
                <p className='mb-1'>Vaše lične podatke prikupljamo i obrađujemo u sledeće svrhe:</p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li><strong>Komunikaciju sa vama</strong> u vezi sa vašim putovanjem i rezervacijom</li>
                    <li><strong>Prosleđivanje potrebnih informacija</strong> našim partnerskim turističkim agencijama i vendorima</li>
                    <li><strong>Obradu plaćanja</strong> i finansijskih transakcija</li>
                    <li><strong>Informisanje putem direktnog marketinga</strong> o uslugama koje pružamo (uz vašu saglasnost)</li>
                    <li><strong>Sprečavanje zloupotreba i prevara</strong> radi zaštite naših korisnika i klijenata</li>
                    <li><strong>Poboljšanje naših usluga</strong> i korisničkog iskustva</li>
                    <li><strong>Ispunjavanje zakonskih obaveza</strong> i regulatornih zahteva</li>
                </ul>
            </Section>

            <Section title='4. Deljenje Podataka sa Trećim Stranama'>
                <p>
                    Delimo neophodne lične podatke sa našim partnerskim turističkim agencijama
                    koji pružaju usluge rezervacije i organizacije putovanja. Ovi partneri primaju
                    plaćanja i odgovorni su za izvršavanje rezervisanih usluga.
                </p>
            </Section>

            <Section title='5. Kolačići i Slične Tehnologije'>
                <SubSection title='5.1 Trenutna upotreba kolačića' />
                <p>
                    Trenutno koristimo kolačiće za čuvanje session tokena koji omogućavaju održavanje
                    vaše prijave na sajt tokom sesije. Ovi kolačići su neophodni za funkcionisanje sajta.
                </p>
                <SubSection title='5.2 Buduća upotreba kolačića' className='mt-8' />
                <p className='mb-1'>
                    U budućnosti možemo proširiti upotrebu kolačića za:
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Analitiku i praćenje korišćenja sajta</li>
                    <li>Personalizaciju sadržaja</li>
                    <li>Marketing i reklamne svrhe</li>
                    <li>Poboljšanje korisničkog iskustva</li>
                </ul>
                <p className='mt-1'>
                    O bilo kojim promenama u upotrebi kolačića bićete obavešteni putem ažuriranja
                    ove politike privatnosti.
                </p>
                <SubSection title='5.3 Upravljanje kolačićima' className='mt-8' />
                <p>
                    Možete kontrolisati kolačiće kroz podešavanja vašeg pregledača. Međutim,
                    onemogućavanje određenih kolačića može uticati na funkcionalnost sajta.
                </p>
            </Section>

            <Section title='6. Bezbednost Podataka'>
                <p>
                    Bezbednost vaših ličnih podataka je važna za nas. Implementirali smo odgovarajuće
                    tehničke i organizacione mere za zaštitu vaših podataka od neovlašćenog pristupa,
                    izmene, otkrivanja ili uništavanja.
                </p>
                <p>
                    Međutim, nijedan metod prenosa preko interneta ili elektronskog čuvanja nije 100%
                    bezbedan, pa ne možemo garantovati apsolutnu bezbednost.
                </p>
            </Section>

            <Section title='7. Čuvanje Podataka'>
                <p>
                    Vaše lične podatke ćemo čuvati samo onoliko dugo koliko je potrebno za ispunjavanje
                    svrha za koje su prikupljeni, uključujući ispunjavanje zakonskih, računovodstvenih
                    ili izveštajnih zahteva.
                </p>
            </Section>

            <Section title='8. Vaša Prava'>
                <p>U vezi sa vašim ličnim podacima imate sledeća prava:</p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li><strong>Pravo pristupa:</strong> možete zatražiti kopiju svojih ličnih podataka</li>
                    <li><strong>Pravo ispravke:</strong> možete zatražiti ispravku netačnih podataka</li>
                    <li><strong>Pravo brisanja:</strong> možete zatražiti brisanje svojih podataka u određenim okolnostima</li>
                    <li><strong>Povlačenje saglasnosti:</strong> možete povući saglasnost za marketing obradu u bilo kom trenutku</li>
                </ul>
                <p>
                    Za ostvarivanje ovih prava kontaktirajte nas putem email adrese navedene na dnu sajta.
                </p>
            </Section>

            <Section title='9. Izmene Politike Privatnosti'>
                <p>
                    Možemo ažurirati našu Politiku privatnosti s vremena na vreme. O bilo kojim promenama
                    ćemo vas obavestiti objavljivanjem nove politike privatnosti na ovoj stranici.
                </p>
            </Section>
        </div>
    )
}

function Section({ title, children, className }: { title: string, children: React.ReactNode, className?: string }) {
    return (
        <section className={`mb-8 ${className}`}>
            <h2 className='text-2xl leading-none font-semibold mb-8 text-center'>{title}</h2>
            {children}
        </section>
    )
}

function SubSection({ title, className }: { title: string, className?: string }) {
    return (
        <h3 className={`text-xl leading-none font-medium mb-8 text-center ${className}`}>{title}</h3>
    )
}