import { Html, Body, Container, Text, Link, Preview, Img, Section, Hr } from '@react-email/components'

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
                            height={200}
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
                            height={200}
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
