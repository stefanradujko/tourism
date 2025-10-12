import { Guest } from '@prisma/client'
import { Html, Body, Container, Text, Link, Preview, Img, Section, Hr } from '@react-email/components'
import { ContactData } from './utils'
import dayjs from 'dayjs'

const logoUrl = 'https://pickandtravel.com/proprietery/logo.png'

export function VerificationEmail({ link }: { link: string }) {
    return (
        <Html>
            <Preview>Potvrdite Email Adresu</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Potvrdite svoju email adresu</Text>
                        <Text style={paragraph}>
                            Hvala Vam što ste se registrovali! Molimo Vas da kliknete na dugme ispod kako biste potvrdili svoju email adresu.
                        </Text>
                        <Link href={link} style={button}>
                            Potvrdi Email
                        </Link>
                        <Text style={doNotReply}>
                            Ovo je automatska poruka. Molimo Vas da ne odgovarate na ovaj email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

export function ForgotPasswordEmail({ link }: { link: string }) {
    return (
        <Html>
            <Preview>Zaboravljena Šifra</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Zaboravljena Šifra</Text>
                        <Text style={paragraph}>
                            Molimo Vas da kliknete na dugme ispod kako biste resetovali svoju šifru.
                        </Text>
                        <Link href={link} style={button}>
                            Resetuj Šifru
                        </Link>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

export function ReservationCancellationUserEmail({ propertyName, date }: { propertyName: string, date: string }) {
    return (
        <Html>
            <Preview>Otkazana Rezervacija - {propertyName}</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Rezervacija je otkazana</Text>
                        <Text style={paragraph}>
                            Vaša rezervacija za <strong>{propertyName}</strong> zakazana za <strong>{date}</strong> je uspešno otkazana.
                        </Text>
                        <Text style={paragraph}>
                            Ukoliko ste platili, sredstva će biti refundirana u skladu sa politikom otkazivanja agencije.
                        </Text>
                        <Text style={doNotReply}>
                            Ovo je automatska poruka. Molimo Vas da ne odgovarate na ovaj email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

export function ReservationCancellationVendorEmail({ propertyName, date, guestName, referenceNumber, room }: { propertyName: string, date: string, guestName: string, referenceNumber: string, room: string }) {
    return (
        <Html>
            <Preview>Otkazana Rezervacija - {propertyName}</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Rezervacija je otkazana</Text>
                        <Text style={paragraph}>
                            Rezervacija za Vaš objekat <strong>{propertyName}</strong> je otkazana.
                        </Text>
                        <Text style={paragraph}>
                            <strong>Detalji rezervacije:</strong><br />
                            Gost: {guestName}<br />
                            Datum: {date}<br />
                            Objekat: {propertyName} <br />
                            Soba: {room} <br />
                            Poziv na broj: {referenceNumber}
                        </Text>
                        <Text style={paragraph}>
                            Molimo Vas da u skladu sa Vašom politikom otkazivanja izvršite refundaciju.
                        </Text>
                        <Text style={paragraph}>
                            Nakon uplate molimo Vas da nam pošaljete potvrdu na email: <a href='mailto:refund@runotech.com'>refund@runotech.com</a>.
                        </Text>
                        <Text style={doNotReply}>
                            Ovo je automatska poruka. Molimo Vas da ne odgovarate na ovaj email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

export function ReservationConfirmationUserEmail({ propertyName, date, price, accountNumber, referenceNumber, agencyName, qrCodeUrl, adults, children, room }: { propertyName: string, date: string, price: number, accountNumber: string, referenceNumber: string, agencyName: string, qrCodeUrl: string, adults: number, children: number, room: string }) {
    return (
        <Html>
            <Preview>Potvrda Rezervacije - {propertyName}</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Rezervacija je kreirana</Text>
                        <Text style={paragraph}>
                            Poštovani/a, Vaša rezervacija je uspešno kreirana.
                        </Text>
                        <Text style={paragraph}>
                            <strong>Detalji rezervacije:</strong><br />
                            Datum: {date} <br />
                            Objekat: {propertyName} <br />
                            Soba: {room} <br />
                            Broj odraslih: {adults} <br />
                            Broj dece: {children} <br />
                        </Text>
                        <Text style={paragraph}>
                            Molimo Vas uplatite <strong>{price} RSD</strong> na sledeći račun:
                        </Text>
                        <Text style={paragraph}>
                            Naziv primaoca: {agencyName} <br />
                            Broj računa: {accountNumber} <br />
                            Model: 00 <br />
                            Poziv na broj: {referenceNumber}
                        </Text>
                        <Text style={paragraph}>
                            QR kod za uplatu:
                        </Text>
                        <Img src={qrCodeUrl} width={200} height={200} alt='QR kod za uplatu' />
                        <Text style={paragraph}>
                            Rok za stizanje uplate je do kraja narednog radnog dana. Nakon toga rezervacija će biti otkazana.
                        </Text>
                        <Text style={doNotReply}>
                            Ovo je automatska poruka. Molimo Vas da ne odgovarate na ovaj email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

export function ReservationPayedUserEmail({ propertyName, date, agencyName, adults, children, room, price }: { propertyName: string, date: string, agencyName: string, adults: number, children: number, room: string, price: number }) {
    return (
        <Html>
            <Preview>Potvrđena Rezervacija</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Rezervacija je plaćena</Text>
                        <Text style={paragraph}>
                            <strong>Detalji rezervacije:</strong><br />
                            Datum: {date} <br />
                            Objekat: {propertyName} <br />
                            Soba: {room} <br />
                            Broj odraslih: {adults} <br />
                            Broj dece: {children} <br />
                            Cena: {price} RSD <br />
                        </Text>
                        <Text style={paragraph}>
                            <strong>Agencija {agencyName} će Vas kontaktirati u najkraćem roku.</strong>
                        </Text>
                        <Text style={doNotReply}>
                            Ovo je automatska poruka. Molimo Vas da ne odgovarate na ovaj email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

export function ReservationPayedVendorEmail({ propertyName, date, price, referenceNumber, room, contactData, guests, paymentType }: { propertyName: string, date: string, price: number, referenceNumber: string, room: string, contactData: ContactData, guests: Guest[], paymentType: string }) {
    return (
        <Html>
            <Preview>Rezervacija Kreirana</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Imate novu rezervaciju</Text>
                        <Text style={paragraph}>
                            <strong>Detalji rezervacije:</strong><br />
                            Objekat: {propertyName} <br />
                            Datum: {date} <br />
                            Soba: {room} <br />
                            <br />
                            Gosti:
                            {guests.map(guest => (
                                <div key={guest.id}>
                                    Ime: {guest.name} <br />
                                    Datum rođenja: {dayjs(guest.birth_date).format('DD.MM.YYYY')} <br />
                                    Nacionalnost: {guest.nationality} <br />
                                    <br />
                                </div>
                            ))}
                            Kontakt osoba: {guests[0].name} <br />
                            Email: {contactData.email} <br />
                            Broj telefona: {contactData.phone} <br />
                            Grad: {contactData.city} <br />
                            Adresa: {contactData.address} <br />
                            Poštanski broj: {contactData.postalCode} <br />

                            Način plaćanja: {paymentType} <br />
                            Poziv na broj: {referenceNumber} <br />
                            Cena: {price} RSD
                        </Text>
                        <Text style={paragraph}>
                            Molimo Vas kontaktirate gosta kako bi dobili informacije o polasku.
                        </Text>
                        <Text style={doNotReply}>
                            Ovo je automatska poruka. Molimo Vas da ne odgovarate na ovaj email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

export function ReservationNotPayedUserEmail({ propertyName, date, room, adults, children }: { propertyName: string, date: string, room: string, adults: number, children: number }) {
    return (
        <Html>
            <Preview>Rezervacija Otkazana</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Section style={logoContainer}>
                        <Img
                            src={logoUrl}
                            width={200}
                            height={128}
                            alt='Logo kompanije'
                            style={logo}
                        />
                    </Section>
                    <Hr style={hr} />
                    <Section style={content}>
                        <Text style={heading}>Rezervacija je otkazana</Text>
                        <Text style={paragraph}>
                            <strong>Detalji rezervacije:</strong><br />
                            Datum: {date} <br />
                            Objekat: {propertyName} <br />
                            Soba: {room} <br />
                            Broj odraslih: {adults} <br />
                            Broj dece: {children} <br />
                        </Text>
                        <Text style={doNotReply}>
                            Ovo je automatska poruka. Molimo Vas da ne odgovarate na ovaj email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    )
}

const main = {
    backgroundColor: '#f5f5f5',
    fontFamily: '-apple-system, "Segoe UI", sans-serif',
}

const container = {
    backgroundColor: '#ffffff',
    margin: '0 auto',
    padding: '20px',
    borderRadius: '5px',
    maxWidth: '600px',
}

const logoContainer = {
    textAlign: 'center' as const,
    marginBottom: '20px',
}

const logo = {
    margin: '0 auto',
}

const hr = {
    borderColor: '#e6e6e6',
    margin: '20px 0',
}

const content = {
    padding: '0 24px',
}

const heading = {
    fontSize: '24px',
    fontWeight: 'bold',
    textAlign: 'center' as const,
    margin: '30px 0',
    color: '#333',
}

const paragraph = {
    fontSize: '16px',
    lineHeight: '26px',
    color: '#555',
}

const button = {
    display: 'block',
    backgroundColor: 'rgb(174 23 77)',
    color: '#fff',
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '16px',
    textAlign: 'center' as const,
    fontWeight: 'bold',
    textDecoration: 'none',
    margin: '30px auto',
    width: '200px',
}

const doNotReply = {
    fontSize: '12px',
    color: '#999',
    textAlign: 'center' as const,
    marginTop: '30px',
    fontStyle: 'italic',
}
