import PageTitle from "@/app/components/ui/page-title"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: 'Uslovi Korišćenja',
}

export default function TermsAndConditionsPage() {
    return (
        <div className='py-4 sm:py-6 xl:py-14 px-6 sm:px-10 xl:px-20 space-y-8 bg-white leading-relaxed'>
            <PageTitle title='Uslovi Korišćenja' description='Ovi uslovi korišćenja regulišu Vaše korišćenje Pick and Travel platforme i definišu prava i obaveze korisnika.' />

            <Section title='1. Uvod i Prihvatanje Uslova'>
                <p>
                    Dobrodošli na Pick and Travel platformu kojom upravlja Runo Technologies LLC (&quot;mi&quot;, &quot;nas&quot;, &quot;naša kompanija&quot;)
                    sa sedištem u Wyoming-u, Sjedinjene Američke Države. Pristupanjem i korišćenjem naše platforme,
                    Vi prihvatate sledeće uslove korišćenja u potpunosti.
                </p>
                <p>
                    Ukoliko se ne slažete sa bilo kojim delom ovih uslova, molimo vas da ne koristite našu platformu.
                    Kontinuiranim korišćenjem servisa potvrđujete da ste pročitali, razumeli i prihvatili sve uslove.
                </p>
            </Section>

            <Section title='2. Priroda Naših Usluga'>
                <SubSection title='2.1 Marketinška kompanija' />
                <p>
                    <strong>Pick and Travel je isključivo marketinška kompanija</strong> koja omogućava korisnicima da
                    pronađu i rezervišu turistička putovanja kroz našu platformu, odnosno agencijama da reklamiraju svoje ponude. Mi <strong>NISMO turistička agencija</strong>
                    i ne organizujemo putovanja direktno.
                </p>
                <p className='my-1'>
                    Naša uloga se ograničava na:
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Prezentaciju turističkih ponuda partnerskih agencija</li>
                    <li>Olakšavanje komunikacije između korisnika i agencija</li>
                    <li>Pružanje platforme za pretragu i rezervaciju</li>
                    <li>Tehnička podrška platforme</li>
                </ul>

                <SubSection title='2.2 Partnerske turističke agencije' className='mt-8' />
                <p className='mb-1'>
                    Sva putovanja organizuju i izvršavaju licencirane turističke agencije koje su naši partneri.
                    Ove agencije su odgovorne za:
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Organizaciju i izvršavanje putovanja</li>
                    <li>Kvalitet pruženih usluga</li>
                    <li>Ispunjavanje ugovornih obaveza prema korisniku</li>
                    <li>Refundiranje sredstava u slučaju otkazivanja</li>
                    <li>Osiguranje i zaštitu putnika</li>
                </ul>
            </Section>

            <Section title='3. Odgovornost i Ograničenja'>
                <SubSection title='3.1 Ograničenje naše odgovornosti' />
                <p className='mb-1'>
                    <strong>Pick and Travel ne snosi odgovornost za:</strong>
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Kvalitet, bezbednost ili izvršavanje turističkih usluga</li>
                    <li>Kašnjenja, otkazivanja ili izmene u putovanju</li>
                    <li>Gubitke, povrede ili štetu nastalu tokom putovanja</li>
                    <li>Neispunjavanje obaveza od strane partnerskih agencija</li>
                    <li>Probleme sa smeštajem, transportom ili drugim uslugama</li>
                    <li>Povraćaj novca</li>
                </ul>

                <SubSection title='3.2 Vaša odgovornost' className='mt-8' />
                <p className='mb-1'>Kao korisnik naše platforme, Vi ste odgovorni za:</p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Pružanje tačnih i potpunih informacija prilikom rezervacije</li>
                    <li>Poštovanje uslova i pravila partnerskih agencija</li>
                    <li>Pravovremeno plaćanje rezervisanih usluga</li>
                    <li>Posedovanje važeće dokumentacije za putovanje</li>
                    <li>Pridržavanje zakona i propisa destinacije</li>
                </ul>
            </Section>

            <Section title='4. Plaćanje i Finansijske Transakcije'>
                <SubSection title='4.1 Direktno plaćanje agencijama' />
                <p>
                    <strong>Sva plaćanja se vrše direktno partnerskim turističkim agencijama</strong> koje organizuju putovanja.
                    Pick and Travel prima, obrađuje i čuva Vaše finansijske podatke isključivo u cilju pružanja informacija agencijama.
                </p>
                <p className='mb-1'>
                    Agencije su odgovorne za:
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Povraćaj sredstava u skladu sa svojim uslovima</li>
                    <li>Rešavanje sporova vezanih za plaćanje</li>
                    <li>Izdavanje računa i potvrde plaćanja</li>
                </ul>

                <SubSection title='4.2 Cene i dostupnost' className='mt-8' />
                <p>
                    Sve cene i dostupnost putovanja su informativnog karaktera i podložne su promenama od strane
                    partnerskih agencija. Konačna cena se potvrđuje direktno sa agencijom u trenutku rezervacije.
                </p>

                <SubSection title='4.3 Tačnost cena' className='mt-8' />
                <p>
                    <strong>Cene prikazane na našoj platformi moraju biti identične cenama na zvaničnim veb sajtovima
                        partnerskih agencija ili cenama koje se nude lično u njihovim kancelarijama.</strong>
                </p>
                <p className='mb-1'>
                    Partnerske agencije su obavezne da ažuriraju cene na našoj platformi <strong>u roku od 24 sata </strong>
                    od ažuriranja cena na svojim zvaničnim kanalima.
                </p>
                <p className='mb-1'>
                    <strong>Prijavljivanje neusklađenih cena:</strong> Ukoliko primetite da se cene na našoj platformi
                    razlikuju od cena na zvaničnom sajtu agencije ili u njihovoj kancelariji, možete nam to prijaviti
                    putem email-a. Molimo priložite:
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Snimke ekrana cena sa oba izvora</li>
                    <li>Vremensku oznaku kada su snimci napravljeni</li>
                    <li>Link do ponude i datum/sobu sa neusklađenom cenom</li>
                </ul>
                <p className='mt-1'>
                    <strong>Sankcije za agencije:</strong> Agencije koje ne ažuriraju cene u predviđenom roku ili
                    namerno prikazuju netačne cene biće sankcionisane u skladu sa ugovorom o partnerstvu, što može
                    uključivati finansijsku kaznu, privremenu suspenziju ili trajno uklanjanje sa platforme.
                </p>
            </Section>

            <Section title='5. Politika Otkazivanja'>
                <SubSection title='5.1 Otkazivanje od strane korisnika' />
                <p className='mb-1'>
                    U slučaju da Vi otkazujete putovanje, podležete pravilima otkazivanja konkretne turističke agencije
                    koja organizuje putovanje. Svaka agencija ima svoje specifične uslove otkazivanja poput različite naknade za otkazivanje u zavisnosti od vremena otkazivanja.
                </p>
                <p>
                    <strong>Važno:</strong> Molimo vas da se upoznate sa uslovima otkazivanja konkretne agencije
                    pre potvrde rezervacije.
                </p>

                <SubSection title='5.2 Otkazivanje od strane agencije' className='mt-8' />
                <p>
                    <strong>U slučaju da partnerska agencija otkaže putovanje, imate pravo na 100% povraćaj sredstava.</strong>
                    Postupak povraćaja sprovodi direktno agencija koja je primila plaćanje.
                </p>
            </Section>

            <Section title='6. Korišćenje Ličnih Podataka'>
                <p className='mb-1'>
                    Korišćenjem naše platforme saglašavate se da se vaši lični podaci koriste u skladu sa našom
                    Politikom privatnosti. Ovo uključuje:
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Prikupljanje potrebnih podataka za rezervaciju</li>
                    <li>Prosleđivanje podataka partnerskim agencijama</li>
                    <li>Komunikaciju u vezi sa Vašim putovanjem</li>
                    <li>Marketing komunikaciju (uz Vašu saglasnost)</li>
                    <li>Poboljšanje naših usluga</li>
                </ul>
                <p className='mt-1'>
                    Za detaljne informacije o tome kako rukujemo Vašim podacima, molimo konsultujte našu <a href='/pages/legal/privacy-policy' className='font-bold hover:underline'>Politiku privatnosti</a>.
                </p>
            </Section>

            <Section title='7. Intelektualna Svojina'>
                <p>
                    Sav sadržaj na Pick and Travel platformi, uključujući tekstove, slike, logotipe, dizajn i softver,
                    zaštićen je autorskim pravima i pripada Runo Technologies LLC ili turističkim agencijama.
                </p>
                <p className='my-1'>
                    Zabranjeno je:
                </p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Kopiranje ili reprodukovanje sadržaja bez dozvole</li>
                    <li>Korišćenje automatizovanih alata za pristup podacima</li>
                </ul>
            </Section>

            <Section title='8. Zabranjena Upotreba'>
                <p className='mb-1'>Zabranjeno je korišćenje platforme za:</p>
                <ul className='list-disc pl-3.5 space-y-1'>
                    <li>Nezakonite aktivnosti</li>
                    <li>Uznemiravanje drugih korisnika</li>
                    <li>Širenje virusa ili malicioznog softvera</li>
                    <li>Pokušaje neovlašćenog pristupa sistemima</li>
                    <li>Lažno predstavljanje ili prevaru</li>
                    <li>Narušavanje prava trećih lica</li>
                </ul>
            </Section>

            <Section title='9. Izmene Uslova'>
                <p>
                    Zadržavamo pravo da izmenimo ove uslove korišćenja u bilo kom trenutku. Možete pratiti izmene posećivanjem ove stranice.
                </p>
                <p>
                    Kontinuiranim korišćenjem platforme nakon objavljivanja izmena potvrđujete prihvatanje
                    novih uslova.
                </p>
            </Section>

            <Section title='10. Završne Odredbe'>
                <SubSection title='10.1 Važenje uslova' />
                <p>
                    Ovi uslovi korišćenja stupaju na snagu od momenta pristupanja platformi i važe dok
                    koristite naše usluge.
                </p>

                <SubSection title='10.2 Deljiva priroda' className='mt-8' />
                <p>
                    Ukoliko se bilo koja odredba ovih uslova smatra nevažećom, ostale odredbe ostaju na snazi.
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
