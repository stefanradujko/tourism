'use client'

import { MutableRefObject, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckoutData, ContactData, GuestData, Variable } from '@/app/lib/utils'
import Button from '@/app/components/ui/button'
import TextField from '@/app/components/ui/text-field'
import DatePicker from '@/app/components/ui/date-picker'
import dayjs, { Dayjs } from 'dayjs'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import LoginIcon from '@mui/icons-material/Login'
import Loading from '@/app/components/ui/loading'
import { transportOptions } from '@/app/lib/options'
import PageTitle from '@/app/components/ui/page-title'
import validator from 'validator'
import { validateDiscountCode } from '@/app/api/actions/discount'
import SellIcon from '@mui/icons-material/Sell'

export default function Style({ userEmail }: { userEmail: string }) {
    const router = useRouter()

    const checkoutData = useRef<CheckoutData | null>(null)
    const originalPrice = useRef<number>(0)

    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [status, setStatus] = useState<'pending' | 'valid' | 'invalid'>('pending')
    const [errorMessage, setErrorMessage] = useState<string>('')
    const [isPending, setIsPending] = useState<boolean>(false)
    const [rerender, setRerender] = useState<number>(0)

    useEffect(() => {
        const storedData = sessionStorage.getItem('checkoutData')
        if (storedData) {
            try {
                const parsedData: CheckoutData = JSON.parse(storedData)

                // Convert string dates back to Dayjs objects
                parsedData.guests = parsedData.guests.map(guest => ({
                    ...guest,
                    birthDate: guest.birthDate ? dayjs(guest.birthDate) : null
                }))
                parsedData.contactData.email = userEmail

                checkoutData.current = parsedData
                originalPrice.current = parsedData.totalPrice
                setIsLoading(false)
            } catch {
                router.push('/')
            }
        } else {
            router.push('/')
        }
        validationCallback()
    }, [router, userEmail])

    const handleSubmit = () => {
        if (status != 'valid') {
            return
        }

        setIsPending(true)
        sessionStorage.setItem('checkoutData', JSON.stringify(checkoutData.current))
        router.push('/pages/payment/checkout')
    }

    const handleDiscountCode = async (discountCode: string): Promise<string | undefined> => {
        if (checkoutData.current == null) {
            return
        }
        if (checkoutData.current.discountCode != undefined) {
            return 'Kod za popust je već primenjen.'
        }

        const discountResult = await validateDiscountCode(discountCode)
        if (discountResult.error) {
            return discountResult.error
        }
        checkoutData.current.totalPrice = parseFloat((checkoutData.current.totalPrice * (1 - discountResult.discount)).toFixed(2))
        checkoutData.current.discountCode = discountCode
        setRerender(rerender + 1)
    }

    const validationCallback = () => {
        if (checkoutData.current == null) {
            return
        }

        const isValidEmail = (email: string) => {
            return validator.isEmail(email)
        }

        const isValidPhone = (phone: string) => {
            const cleanPhone = phone.replace(/[\s\-\(\)]/g, '')
            return /^(06\d{7,8}|(\+381)\d{8,9})$/.test(cleanPhone)
        }

        const isValidPostalCode = (postalCode: string) => {
            return /^\d{5}$/.test(postalCode)
        }

        const isValidDate = (date: Dayjs | null) => {
            return date != null && date.isValid() && date.isBefore(dayjs())
        }

        const contactValidation = {
            email: isValidEmail(checkoutData.current.contactData.email),
            phone: isValidPhone(checkoutData.current.contactData.phone),
            postalCode: isValidPostalCode(checkoutData.current.contactData.postalCode)
        }

        const guestValidation = checkoutData.current.guests.map((guest, index) => ({
            index,
            birthDate: isValidDate(guest.birthDate)
        }))

        const isContactDataFilled = checkoutData.current.contactData.email != '' &&
            checkoutData.current.contactData.phone != '' &&
            checkoutData.current.contactData.address != '' &&
            checkoutData.current.contactData.city != '' &&
            checkoutData.current.contactData.postalCode != ''

        const isGuestDataFilled = checkoutData.current.guests.every(guest =>
            guest.firstName != '' &&
            guest.lastName != '' &&
            guest.birthDate != null &&
            guest.nationality != ''
        )

        if (!isContactDataFilled || !isGuestDataFilled) {
            setStatus('pending')
            return
        }

        if (!contactValidation.email) {
            setErrorMessage('Email adresa nije validna.')
            setStatus('invalid')
            return
        }
        if (!contactValidation.phone) {
            setErrorMessage('Broj telefona mora počinjati sa 06 ili +381 i biti validan srpski broj.')
            setStatus('invalid')
            return
        }
        if (!contactValidation.postalCode) {
            setErrorMessage('Poštanski broj mora imati 5 cifara.')
            setStatus('invalid')
            return
        }

        for (const { index, birthDate } of guestValidation) {
            if (!birthDate) {
                setErrorMessage(`Datum rođenja za ${index + 1}. osobu nije validan.`)
                setStatus('invalid')
                return
            }
        }

        const ages = checkoutData.current.guests.map(guest => dayjs().diff(guest.birthDate, 'year'))

        // Validate that children ages match checkoutData.children
        const childrenAges = ages.filter(age => age < 18).sort((a, b) => a - b)
        const expectedChildrenAges = [...checkoutData.current.children].sort((a, b) => a - b)

        if (childrenAges.length != expectedChildrenAges.length ||
            !childrenAges.every((age, index) => age == expectedChildrenAges[index])) {
            setErrorMessage('Uzrasti gostiju ne odgovaraju početnoj rezervaciji. Molimo Vas proverite datume rođenja ili ponovo pretražite aranžmane.')
            setStatus('invalid')
            return
        }

        setStatus('valid')
    }

    return (
        isLoading ? (
            <Loading />
        ) : (
            <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
                <PageTitle title='Rezervacija' description='Unesite Vaše podatke i pregledajte detalje rezervacije pre nego što nastavite sa plaćanjem.' />
                <div className='grid lg:grid-cols-2 gap-8'>
                    <PaymentForm
                        checkoutData={checkoutData as MutableRefObject<CheckoutData>}
                        validationCallback={validationCallback}
                        handleDiscountCode={handleDiscountCode}
                    />
                    <ReservationDetails
                        checkoutData={checkoutData as MutableRefObject<CheckoutData>}
                        status={status}
                        errorMessage={errorMessage}
                        handleSubmit={handleSubmit}
                        isPending={isPending}
                        originalPrice={originalPrice.current}
                    />
                </div>
            </div>
        )
    )
}

function PaymentForm({ checkoutData, validationCallback, handleDiscountCode }: { checkoutData: MutableRefObject<CheckoutData>, validationCallback: () => void, handleDiscountCode: (value: string) => Promise<string | undefined> }) {
    const [status, setStatus] = useState<'pending' | 'valid' | 'invalid'>('pending')
    const [loading, setLoading] = useState(false)
    const errorMessage = useRef<string>('')
    const discountCode = useRef<string>(checkoutData.current.discountCode || '')

    const setContactData = <T extends keyof ContactData>(key: T, value: ContactData[T]) => {
        checkoutData.current.contactData[key] = value
        validationCallback()
    }

    const setGuestData = <T extends keyof GuestData>(index: number, key: T, value: GuestData[T]) => {
        checkoutData.current.guests[index][key] = value
        validationCallback()
    }

    const setDiscountCode = async () => {
        setLoading(true)
        const error = await handleDiscountCode(discountCode.current)
        if (error) {
            setStatus('invalid')
            errorMessage.current = error
        }
        else {
            setStatus('valid')
        }
        setLoading(false)
    }

    return (
        <div className='space-y-6'>
            <div className='bg-white rounded px-8 py-7 border space-y-6'>
                <SectionTitle title='Kontakt podaci' />
                <p className='text-faint leading-snug'>
                    Unesite podatke osobe za kontakt.
                </p>
                <div className='space-y-6'>
                    <div className='grid sm:grid-cols-2 gap-6'>
                        <FormField label='Ime'>
                            <TextField
                                name='firstName'
                                autoComplete='given-name'
                                type='text'
                                value={checkoutData.current.guests[0].firstName}
                                onChange={(value) => setGuestData(0, 'firstName', value)}
                                placeholder='Ime'
                            />
                        </FormField>
                        <FormField label='Prezime'>
                            <TextField
                                name='lastName'
                                autoComplete='family-name'
                                type='text'
                                value={checkoutData.current.guests[0].lastName}
                                onChange={(value) => setGuestData(0, 'lastName', value)}
                                placeholder='Prezime'
                            />
                        </FormField>
                    </div>

                    <div className='grid sm:grid-cols-2 gap-6'>
                        <FormField label='Datum rođenja'>
                            <div className='rounded px-2 border hover:shadow-hover transition-shadow duration-300'>
                                <DatePicker
                                    date={new Variable(checkoutData.current.guests[0].birthDate, (date) => setGuestData(0, 'birthDate', date))}
                                    ariaLabel='Datum rođenja'
                                    disablePast={false}
                                    disableFuture={true}
                                    iconPrimary={false}
                                    className='[&_.MuiInputBase-input]:py-[0.95rem]'
                                />
                            </div>
                        </FormField>
                        <FormField label='Nacionalnost'>
                            <TextField
                                name='nationality'
                                autoComplete='country-name'
                                type='text'
                                value={checkoutData.current.guests[0].nationality}
                                onChange={(value) => setGuestData(0, 'nationality', value)}
                                placeholder='Nacionalnost na pasošu'
                                ariaLabel='Nacionalnost'
                            />
                        </FormField>
                    </div>

                    <div className='grid sm:grid-cols-2 gap-6'>
                        <FormField label='Email'>
                            <TextField
                                name='email'
                                autoComplete='email'
                                type='text'
                                value={checkoutData.current.contactData.email}
                                onChange={(value) => setContactData('email', value)}
                                placeholder='primer@email.com'
                            />
                        </FormField>
                        <FormField label='Broj telefona'>
                            <TextField
                                name='phone'
                                autoComplete='tel'
                                type='text'
                                value={checkoutData.current.contactData.phone}
                                onChange={(value) => setContactData('phone', value)}
                                placeholder='06X XXX XXXX'
                            />
                        </FormField>
                    </div>

                    <FormField label='Adresa'>
                        <TextField
                            name='address'
                            autoComplete='address-line1'
                            type='text'
                            value={checkoutData.current.contactData.address}
                            onChange={(value) => setContactData('address', value)}
                            placeholder='Adresa'
                        />
                    </FormField>

                    <div className='grid sm:grid-cols-2 gap-6'>
                        <FormField label='Grad'>
                            <TextField
                                name='city'
                                autoComplete='address-level2'
                                type='text'
                                value={checkoutData.current.contactData.city}
                                onChange={(value) => setContactData('city', value)}
                                placeholder='Grad'
                            />
                        </FormField>
                        <FormField label='Poštanski broj'>
                            <TextField
                                name='postalCode'
                                autoComplete='postal-code'
                                type='text'
                                value={checkoutData.current.contactData.postalCode}
                                onChange={(value) => setContactData('postalCode', value)}
                                placeholder='11000'
                            />
                        </FormField>
                    </div>
                </div>
            </div>

            <div className='bg-white rounded px-8 py-7 border space-y-5'>
                <SectionTitle title='Podaci putnika' />
                <p className='text-faint leading-snug'>
                    Unesite podatke za ostale putnike.
                </p>
                <div className='space-y-6'>
                    {Array.from({ length: checkoutData.current.numAdults + checkoutData.current.children.length - 1 }, (_, index) => (
                        <div key={`adult-${index}`}>
                            <h3 className='text-lg font-medium mb-4 text-primary'>
                                {index + 2}. Osoba
                            </h3>
                            <div className='space-y-6'>
                                <div className='grid sm:grid-cols-2 gap-6'>
                                    <FormField label='Ime'>
                                        <TextField
                                            name={`firstName-${index + 1}`}
                                            autoComplete='given-name'
                                            type='text'
                                            value={checkoutData.current.guests[index + 1].firstName}
                                            onChange={(value) => setGuestData(index + 1, 'firstName', value)}
                                            placeholder='Ime'
                                        />
                                    </FormField>
                                    <FormField label='Prezime'>
                                        <TextField
                                            name={`lastName-${index + 1}`}
                                            autoComplete='family-name'
                                            type='text'
                                            value={checkoutData.current.guests[index + 1].lastName}
                                            onChange={(value) => setGuestData(index + 1, 'lastName', value)}
                                            placeholder='Prezime'
                                        />
                                    </FormField>
                                </div>
                                <div className='grid sm:grid-cols-2 gap-6'>
                                    <FormField label='Datum rođenja'>
                                        <div className='rounded px-2 border hover:shadow-hover transition-shadow duration-300'>
                                            <DatePicker
                                                date={new Variable(
                                                    checkoutData.current.guests[index + 1].birthDate,
                                                    (date) => setGuestData(index + 1, 'birthDate', date)
                                                )}
                                                ariaLabel={`Datum rođenja odrasle osobe ${index + 2}`}
                                                disablePast={false}
                                                disableFuture={true}
                                                iconPrimary={false}
                                                className='[&_.MuiInputBase-input]:py-[0.95rem]'
                                            />
                                        </div>
                                    </FormField>
                                    <FormField label='Nacionalnost'>
                                        <TextField
                                            name={`nationality-${index + 1}`}
                                            autoComplete='country-name'
                                            type='text'
                                            value={checkoutData.current.guests[index + 1].nationality}
                                            onChange={(value) => setGuestData(index + 1, 'nationality', value)}
                                            placeholder='Nacionalnost na pasošu'
                                            ariaLabel={`Nacionalnost odrasle osobe ${index + 2}`}
                                        />
                                    </FormField>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className='relative bg-white rounded px-8 py-7 border space-y-5'>
                <SectionTitle title='Kod za popust' />
                <div className='grid grid-cols-2 gap-6'>
                    <TextField
                        name='discountCode'
                        type='text'
                        value={checkoutData.current.discountCode || ''}
                        onChange={(value) => { discountCode.current = value }}
                        placeholder='Unesite kod za popust'
                    />
                    <Button
                        disabled={loading || status == 'valid'}
                        onClick={() => setDiscountCode()}
                    >
                        {loading ? 'Primenjivanje...' : 'Primeni'}
                    </Button>
                </div>
                <DiscountStatusBar status={status} errorMessage={errorMessage.current} />
            </div>
        </div >
    )
}

function ReservationDetails({
    checkoutData,
    status,
    errorMessage,
    handleSubmit,
    isPending,
    originalPrice
}: {
    checkoutData: MutableRefObject<CheckoutData>,
    status: 'pending' | 'valid' | 'invalid',
    errorMessage: string,
    handleSubmit: () => void,
    isPending: boolean,
    originalPrice: number
}) {
    return (
        <div className='space-y-6'>
            <div className='bg-white rounded px-8 py-7 border space-y-6'>
                <SectionTitle title='Vaša rezervacija' />
                <p className='text-faint leading-snug'>
                    Proverite detalje rezervacije.
                </p>
                <div className='space-y-3.5 rounded bg-secondary border px-5 py-4'>
                    <div className='grid sm:grid-cols-2 gap-6'>
                        <InfoItem label='Smeštaj'>
                            {checkoutData.current.propertyName}
                        </InfoItem>
                        <InfoItem label='Soba'>
                            {checkoutData.current.roomName}
                        </InfoItem>
                    </div>
                    <div className='grid sm:grid-cols-2 gap-6'>
                        <InfoItem label='Polazak'>
                            {dayjs(checkoutData.current.tourStartDate).format('DD.MM.YYYY.')}
                        </InfoItem>
                        <InfoItem label='Povratak'>
                            {dayjs(checkoutData.current.tourEndDate).format('DD.MM.YYYY.')}
                        </InfoItem>
                    </div>
                    <div className='grid sm:grid-cols-2 gap-6'>
                        <InfoItem label='Broj odraslih'>
                            {checkoutData.current.numAdults}
                        </InfoItem>
                        <InfoItem label='Broj dece'>
                            {checkoutData.current.children.length}
                        </InfoItem>
                    </div>
                    <div className='grid sm:grid-cols-2 gap-6'>
                        <InfoItem label='Transport'>
                            {transportOptions.find(option => option.key == checkoutData.current.transport)?.label}
                        </InfoItem>
                    </div>
                </div>

                <div className='border-t pt-5'>
                    <InfoItem label='Ukupna cena' isHighlighted={true}>
                        <div className='flex items-start gap-2'>
                            <div className='flex text-xl gap-1'>
                                <span className='font-bold'> {`${checkoutData.current.totalPrice}`} </span>
                                <span className='font-semibold text-primary'> € </span>
                            </div>
                            {checkoutData.current.discountCode && (
                                <div className='flex font-medium text-base gap-1 text-faint line-through'>
                                    <span> {`${originalPrice}`} </span>
                                    <span> € </span>
                                </div>
                            )}
                        </div>
                    </InfoItem>
                </div>

                <StatusBar status={status} errorMessage={errorMessage} />
            </div>

            <ProcessExplanation />

            <Button type='submit' disabled={status != 'valid' || isPending} onClick={handleSubmit}>
                <div className='flex items-center justify-center gap-1'>
                    <span>{isPending ? 'Preusmeravanje...' : 'Nastavite Plaćanje'}</span>
                    <LoginIcon fontSize='small' />
                </div>
            </Button>
        </div>
    )
}

function ProcessExplanation() {
    return (
        <div className='bg-white rounded px-8 py-7 border space-y-6'>
            <SectionTitle title='Kako funkcioniše proces rezervisanja' />
            <ul className='space-y-3'>
                {[
                    'Klikom na dugme "Nastavite Plaćanje" bićete u mogućnosti da izaberete način plaćanja, nakon čega je rezervacija zaključena.',
                    'Rezervacija važi do kraja narednog radnog dana. Ukoliko do tada ne uplatite avans, rezervacija se otkazuje.',
                    'Većina banaka obrađuje transakcije do 17h, stoga molimo izvršite uplatu do 15h kako bi zasigurno stigla tog dana.',
                    'Nakon što legne uplata dobićete email potvrdu rezervacije. Agencija će Vas potom kontaktirati o detaljima putovanja.',
                    'Ukoliko želite da otkažete rezervaciju, možete to učiniti klikom na dugme "Otkaži" u sekciji "Rezervacije", pri čemu podležete uslovima otkazivanja agencije.',
                    'Ukoliko Vam agencija otkaže, dobijate 100% novca nazad i agencija snosi dodatne troškove.',
                    'Cena aranžmana mora biti ista kao i u agenciji. Ukoliko nije molimo Vas da prijavite oglas slanjem maila na info@runotech.com.'
                ].map((item, i) => (
                    <li key={i} className='flex items-start gap-3'>
                        <TaskAltIcon className='text-primary mt-0.5' fontSize='small' />
                        <span className={`${i == 1 || i == 2 ? 'font-medium' : ''} leading-relaxed`}>{item}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

function InfoItem({ label, isHighlighted = false, children }: { label: string, isHighlighted?: boolean, children: React.ReactNode }) {
    return (
        <div className='flex justify-between gap-3 text-right'>
            <span className={`${isHighlighted ? 'font-medium text-base' : 'text-faint'}`}>
                {label}:
            </span>
            <span className='font-medium'>
                {children}
            </span>
        </div>
    )
}

function SectionTitle({ title }: { title: string }) {
    return (
        <h2 className='text-xl font-semibold leading-none'>{title}</h2>
    )
}

function FormField({ label, children }: { label: string, children: React.ReactNode }) {
    return (
        <div className='space-y-3'>
            <div className='font-medium'>
                {label}
            </div>
            {children}
        </div>
    )
}

function StatusBar({ status, errorMessage }: { status: 'pending' | 'valid' | 'invalid', errorMessage: string }) {
    const getStatusConfig = () => {
        switch (status) {
            case 'pending':
                return {
                    bgColor: 'bg-yellow-50',
                    borderColor: 'border-yellow-200',
                    iconColor: 'text-yellow-600',
                    textColor: 'text-yellow-800',
                    title: 'Validacija',
                    message: 'Molimo Vas popunite sva polja.'
                }
            case 'valid':
                return {
                    bgColor: 'bg-green-50',
                    borderColor: 'border-green-200',
                    iconColor: 'text-green-600',
                    textColor: 'text-green-800',
                    title: 'Gotovi ste!',
                    message: 'Nastavite sa plaćanjem.'
                }
            case 'invalid':
                return {
                    bgColor: 'bg-red-50',
                    borderColor: 'border-red-200',
                    iconColor: 'text-red-600',
                    textColor: 'text-red-800',
                    title: 'Greška u podacima!',
                    message: errorMessage
                }
        }
    }

    const config = getStatusConfig()

    return (
        <div className={`${config.bgColor} border ${config.borderColor} p-4 rounded`}>
            <div className='flex items-start gap-3'>
                <TaskAltIcon className={config.iconColor} fontSize='small' />
                <div className={`text-sm ${config.textColor}`}>
                    <p className='font-medium'>{config.title}</p>
                    <p>{config.message}</p>
                </div>
            </div>
        </div>
    )
}

function DiscountStatusBar({ status, errorMessage }: { status: 'pending' | 'valid' | 'invalid', errorMessage: string }) {
    return (
        status != 'pending' && (
            <div className={`${status == 'valid' ? 'bg-green-50' : 'bg-red-50'} border ${status == 'valid' ? 'border-green-200' : 'border-red-200'} p-4 rounded`}>
                <div className='flex items-start gap-3'>
                    <SellIcon className={status == 'valid' ? 'text-green-600' : 'text-red-600'} fontSize='small' />
                    <div className={`text-sm ${status == 'valid' ? 'text-green-800' : 'text-red-800'}`}>
                        <p className='font-medium'>{status == 'valid' ? 'Uspeh!' : 'Greška!'}</p>
                        <p>{status == 'valid' ? 'Kod za popust je primenjen.' : errorMessage}</p>
                    </div>
                </div>
            </div>
        ))
}