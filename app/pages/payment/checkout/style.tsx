'use client'

import PaymentsIcon from '@mui/icons-material/Payments'
import { generateIPSQRCode } from '@/app/lib/qr-payment'
import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { useRouter } from 'next/navigation'
import QrCodeIcon from '@mui/icons-material/QrCode'
import PaymentIcon from '@mui/icons-material/Payment'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import { CheckboxOption, CheckoutData, PaymentData, Variable, ServerGuestData } from '@/app/lib/utils'
import Loading from '@/app/components/ui/loading'
import { generateReferenceNumber, convertToRSD } from '@/app/lib/price'
import Button from '@/app/components/ui/button'
import dayjs from 'dayjs'
import Checkbox from '@/app/components/ui/checkbox'
import { reserve } from '@/app/api/actions/reservations'
import Alert from '@/app/components/ui/alert'
import Message from '@/app/components/ui/message'
import PageTitle from '@/app/components/ui/page-title'


export default function Style() {
    const router = useRouter()

    const [isLoading, setIsLoading] = useState(true)
    const [paymentMethod, setPaymentMethod] = useState<'QR' | 'BANK' | 'CARD' | 'INSTALLMENT'>('QR')
    const [paymentType, setPaymentType] = useState<'ADVANCE' | 'FULL'>('FULL')
    const [contractConfirmed, setContractConfirmed] = useState(false)
    const [alert, setAlert] = useState<boolean>(false)
    const [success, setSuccess] = useState<boolean>(false)
    const [isPending, setIsPending] = useState<boolean>(false)

    const checkoutData = useRef<CheckoutData | null>(null)
    const paymentData = useRef<PaymentData | null>(null)
    const alertMessage = useRef<string>('')

    const handleReservation = async () => {
        setIsPending(true)
        const payment = paymentMethod == 'INSTALLMENT' ? 'INSTALLMENT' : paymentType

        if (checkoutData.current && paymentData.current) {
            // Convert guests data to plain objects by converting Dayjs to Date
            const guestsWithPlainDates: ServerGuestData[] = checkoutData.current.guests.map(guest => ({
                ...guest,
                birthDate: guest.birthDate ? guest.birthDate.toDate() : null
            }))

            const error = await reserve(checkoutData.current.tourId, checkoutData.current.roomId, guestsWithPlainDates, checkoutData.current.contactData, checkoutData.current.transport, paymentData.current.referenceNumber, payment, checkoutData.current.discountCode)

            if (error) {
                setAlert(true)
                alertMessage.current = error
                setIsPending(false)
            } else {
                setSuccess(true)
                setIsPending(false)
            }
        } else {
            setIsPending(false)
        }
    }

    useEffect(() => {
        const initializePaymentData = async () => {
            const storedData = sessionStorage.getItem('checkoutData')
            if (storedData) {
                try {
                    const parsedData: CheckoutData = JSON.parse(storedData)
                    parsedData.totalPrice = await convertToRSD(parsedData.totalPrice)
                    checkoutData.current = parsedData

                    // Convert string dates back to Dayjs objects
                    parsedData.guests = parsedData.guests.map(guest => ({
                        ...guest,
                        birthDate: guest.birthDate ? dayjs(guest.birthDate) : null
                    }))

                    paymentData.current = {
                        accountNumber: parsedData.accountNumber,
                        amount: parsedData.totalPrice,
                        referenceNumber: generateReferenceNumber(),
                        payerName: parsedData.guests[0].firstName + ' ' + parsedData.guests[0].lastName,
                        payeeName: parsedData.agencyName,
                        advancePaymentPercentage: parsedData.advancePaymentPercentage
                    }
                    setIsLoading(false)
                } catch {
                    router.push('/')
                }
            } else {
                router.push('/')
            }
        }

        initializePaymentData()
    }, [router])

    return (
        isLoading ? (
            <Loading />
        ) : (
            success ? (
                <Message
                    title='Uspešno rezervisano'
                    message='Vaša rezervacija je uspešno završena.'
                    type='success'
                />
            ) : (
                <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
                    <PageTitle title='Plaćanje' description='Izaberite način plaćanja i dovršite rezervaciju' />
                    <div className='grid lg:grid-cols-2 gap-8'>
                        <div className='space-y-6'>
                            <PaymentMethodSelector
                                paymentMethod={new Variable(paymentMethod, setPaymentMethod)}
                                paymentType={new Variable(paymentType, setPaymentType)}
                                checkoutData={checkoutData as MutableRefObject<CheckoutData>}
                            />
                            <PaymentAmountSelector
                                paymentData={paymentData as MutableRefObject<PaymentData>}
                                checkoutData={checkoutData as MutableRefObject<CheckoutData>}
                                paymentType={new Variable(paymentType, setPaymentType)}
                                paymentMethod={paymentMethod}
                            />
                        </div>

                        <div className='space-y-6'>
                            {paymentMethod == 'QR' &&
                                <QRCode paymentData={paymentData as MutableRefObject<PaymentData>} />
                            }
                            {paymentMethod == 'BANK' &&
                                <BankTransfer paymentData={paymentData as MutableRefObject<PaymentData>} />
                            }
                            {paymentMethod == 'CARD' &&
                                <CardPayment />
                            }
                            {paymentMethod == 'INSTALLMENT' &&
                                <Installment
                                    paymentData={paymentData as MutableRefObject<PaymentData>}
                                    checkoutData={checkoutData as MutableRefObject<CheckoutData>}
                                />
                            }

                            <ContractConfirmation
                                checked={new Variable(contractConfirmed, setContractConfirmed)}
                            />

                            <div className='relative'>
                                <Button disabled={!contractConfirmed || isPending} onClick={handleReservation}>
                                    {isPending ? 'Rezervisanje...' : 'Završi rezervaciju'}
                                </Button>
                                <Alert enabled={alert} message={alertMessage.current} onClose={() => setAlert(false)} />
                            </div>
                        </div>
                    </div>
                </div>
            )
        )
    )
}

function PaymentMethodSelector({ paymentMethod, checkoutData, paymentType }: {
    paymentMethod: Variable<'QR' | 'BANK' | 'CARD' | 'INSTALLMENT'>
    checkoutData: MutableRefObject<CheckoutData>
    paymentType: Variable<'ADVANCE' | 'FULL'>
}) {
    const yearDiff = dayjs(checkoutData.current.tourStartDate).diff(dayjs(), 'year')
    const monthDiff = dayjs(checkoutData.current.tourStartDate).diff(dayjs(), 'month')
    const totalMonthsRemaining = Math.max(1, yearDiff * 12 + monthDiff)
    const isInstallmentDisabled = totalMonthsRemaining < 3

    const handlePaymentMethodChange = (method: string) => {
        paymentMethod.set(method as typeof paymentMethod.get)
        if (method == 'INSTALLMENT') {
            paymentType.set('ADVANCE')
        }
    }

    const paymentMethods = [
        {
            id: 'QR',
            icon: <QrCodeIcon />,
            title: 'QR kod',
            description: 'Skenirajte QR kod bankarskom aplikacijom',
            disabled: false
        },
        // {
        //     id: 'card',
        //     icon: <PaymentIcon />,
        //     title: 'Kartica',
        //     description: 'Unesite podatke kartice i platite online',
        //     disabled: false
        // },
        {
            id: 'BANK',
            icon: <PaymentsIcon />,
            title: 'Bankovni prenos',
            description: 'Uplatite na račun koristeći bankarsku aplikaciju',
            disabled: false
        },
        {
            id: 'INSTALLMENT',
            icon: <CalendarMonthIcon />,
            title: 'Rate',
            description: isInstallmentDisabled
                ? 'Manje od 3 meseca do polaska - nije dostupno'
                : 'Odložite plaćanje uz beskamatne mesečne rate',
            disabled: isInstallmentDisabled
        }
    ]

    return (
        <div className='bg-white rounded px-8 py-7 border space-y-6 h-min'>
            <SectionTitle title='Način plaćanja' />
            <div className='space-y-3'>
                {paymentMethods.map((method) => (
                    <PaymentOption
                        key={method.id}
                        id={method.id}
                        title={method.title}
                        description={method.description}
                        disabled={method.disabled}
                        selected={paymentMethod.get == method.id}
                        onClick={() => !method.disabled && handlePaymentMethodChange(method.id)}
                        icon={method.icon}
                    />
                ))}
            </div>
        </div>
    )
}

function PaymentAmountSelector({ paymentData, checkoutData, paymentType, paymentMethod }: { paymentData: MutableRefObject<PaymentData>, checkoutData: MutableRefObject<CheckoutData>, paymentType: Variable<'ADVANCE' | 'FULL'>, paymentMethod: 'QR' | 'BANK' | 'CARD' | 'INSTALLMENT' }) {
    const advanceAmount = parseFloat((checkoutData.current.totalPrice * paymentData.current.advancePaymentPercentage).toFixed(2))
    const fullAmount = checkoutData.current.totalPrice

    const startDate = dayjs(checkoutData.current.tourStartDate)
    const daysUntilTrip = startDate.diff(dayjs(), 'day')
    const isAdvanceDisabled = daysUntilTrip < checkoutData.current.daysBeforeLastPayment

    const handlePaymentAmountTypeChange = (type: 'ADVANCE' | 'FULL') => {
        if (type == 'ADVANCE') {
            paymentData.current = {
                ...paymentData.current,
                amount: advanceAmount
            }
        } else {
            paymentData.current = {
                ...paymentData.current,
                amount: fullAmount
            }
        }
        paymentType.set(type)
    }

    const amountOptions = [
        {
            id: 'FULL',
            title: 'Pun iznos',
            description: `Platite celokupan iznos odmah - ${fullAmount} RSD`,
            amount: fullAmount.toString(),
            disabled: paymentMethod == 'INSTALLMENT'
        },
        {
            id: 'ADVANCE',
            title: 'Avans',
            description: isAdvanceDisabled
                ? `Avans nije dostupan - manje od ${checkoutData.current.daysBeforeLastPayment} dana do polaska`
                : `Platite ${paymentData.current.advancePaymentPercentage * 100}% sada, ostatak do ${checkoutData.current.daysBeforeLastPayment} dana pre polaska - ${advanceAmount} RSD`,
            amount: advanceAmount,
            disabled: isAdvanceDisabled
        }
    ]

    return (
        <div className='bg-white rounded px-8 py-7 border space-y-6 h-min'>
            <SectionTitle title='Iznos plaćanja' />
            <div className='space-y-3'>
                {amountOptions.map((option) => (
                    <PaymentOption
                        key={option.id}
                        id={option.id}
                        title={option.title}
                        description={option.description}
                        disabled={option.disabled}
                        selected={paymentType.get == option.id}
                        onClick={() => !option.disabled && handlePaymentAmountTypeChange(option.id as 'ADVANCE' | 'FULL')}
                    />
                ))}
            </div>
        </div>
    )
}

function QRCode({ paymentData }: { paymentData: MutableRefObject<PaymentData> }) {
    const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null)

    useEffect(() => {
        const generateQRCode = async () => {
            const qrUrl = await generateIPSQRCode(paymentData.current)
            setQrCodeUrl(qrUrl)
        }
        generateQRCode()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paymentData.current.amount])

    return (
        <div className='bg-white rounded px-8 py-7 border space-y-6'>
            <SectionTitle title='QR kod za plaćanje' />
            <p className='text-faint leading-snug'>
                Skenirajte QR kod Vašom bankarskom aplikacijom.
            </p>
            <div className='flex justify-center'>
                {!qrCodeUrl ? (
                    <div className='w-56 h-56 p-4 bg-secondary rounded flex items-center justify-center text-center'>
                        <span className='text-faint'>Generiše se QR kod...</span>
                    </div>
                ) : (
                    <div className='p-4 rounded border-2'>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={qrCodeUrl} alt='QR kod' className='w-56 h-56' />
                    </div>
                )}
            </div>
            <PaymentNotice />
        </div>
    )
}

function BankTransfer({ paymentData }: { paymentData: MutableRefObject<PaymentData> }) {
    const bankTransferData = [
        {
            label: 'Naziv primaoca:',
            value: paymentData.current.payeeName
        },
        {
            label: 'Broj računa:',
            value: paymentData.current.accountNumber
        },
        {
            label: 'Iznos:',
            value: `${paymentData.current.amount} RSD`
        },
        {
            label: 'Model:',
            value: '00'
        },
        {
            label: 'Poziv na broj:',
            value: paymentData.current.referenceNumber
        },
    ]

    return (
        <div className='bg-white rounded px-8 py-7 border space-y-6'>
            <SectionTitle title='Bankovni prenos' />
            <p className='text-faint leading-snug'>
                Uplatite na račun koristeći Vašu bankarsku aplikaciju.
            </p>

            <div className='bg-secondary  border px-5 py-4 rounded space-y-3.5'>
                <div className='font-semibold'>Podaci za uplatu:</div>
                {bankTransferData.map((item, i) => (
                    <div key={i} className='flex justify-between gap-2'>
                        <span>{item.label}</span>
                        <span className='font-medium'>{item.value}</span>
                    </div>
                ))}
            </div>
            <PaymentNotice />
        </div>
    )
}

function CardPayment() {
    return (
        <div className='bg-white rounded px-8 py-7 border space-y-6'>
            <SectionTitle title='Plaćanje karticom' />
            <div className='bg-secondary p-10 rounded text-center space-y-6 border'>
                <PaymentIcon className='text-gray-400' style={{ fontSize: 64 }} />
                <p className='font-medium'>Plaćanje karticom će biti dostupno uskoro</p>
                <p className='text-sm text-faint'>
                    Trenutno možete koristiti QR kod ili prenos na račun
                </p>
            </div>
        </div>
    )
}

function Installment({ paymentData, checkoutData }: { paymentData: MutableRefObject<PaymentData>, checkoutData: MutableRefObject<CheckoutData> }) {
    const startDate = dayjs(checkoutData.current.tourStartDate).subtract(checkoutData.current.daysBeforeLastPayment, 'day')

    const yearDiff = startDate.diff(dayjs(), 'year')
    const monthDiff = startDate.diff(dayjs(), 'month')
    const totalMonthsRemaining = yearDiff * 12 + monthDiff

    const maxInstallments = Math.min(12, totalMonthsRemaining)

    const advancePayment = checkoutData.current.totalPrice * paymentData.current.advancePaymentPercentage
    const monthlyPayment = (checkoutData.current.totalPrice - advancePayment) / maxInstallments

    const [selectedMethod, setSelectedMethod] = useState<'qr' | 'bank'>('qr')

    const paymentOptions = [
        {
            id: 'qr',
            icon: <QrCodeIcon />,
            title: 'QR kod',
            description: 'Skenirajte QR kod Vašom bankarskom aplikacijom'
        },
        {
            id: 'bank',
            icon: <PaymentsIcon />,
            title: 'Bankovni prenos',
            description: 'Uplatite na račun koristeći Vašu bankarsku aplikaciju'
        }
    ]

    const installmentsData = [
        {
            label: 'Avans (sada):',
            value: `${advancePayment.toFixed(2)} RSD`
        },
        {
            label: 'Mesečno:',
            value: `${monthlyPayment.toFixed(2)} RSD`
        },
        {
            label: 'Poslednja rata:',
            value: `${startDate.format('DD.MM.YYYY.')}`
        },
        {
            label: 'Ukupno:',
            value: `${checkoutData.current.totalPrice} RSD`
        }
    ]
    return (
        <div className='space-y-6'>
            <div className='bg-white rounded px-8 py-7 border space-y-6'>
                <SectionTitle title='Plaćanje u ratama' />
                <p className='text-faint leading-snug'>
                    Odložite plaćanje do {maxInstallments} mesečnih rata. Platite avans sada, ostatak u jednakim mesečnim ratama i to <b>bez kamate</b>.
                </p>

                <div className='bg-secondary border px-5 py-4 rounded space-y-3.5'>
                    <div className='font-semibold'>Plan rata:</div>
                    {installmentsData.map((item, i) => (
                        <div key={i} className='flex justify-between'>
                            <span>{item.label}</span>
                            <span className='font-medium'>{item.value}</span>
                        </div>
                    ))}
                </div>
                <div className='text-faint leading-snug'>
                    <p> Agencija će Vas kontaktirati povodom plaćanja mesečnih rata. </p>
                    <p>Izaberite način plaćanja za avans:</p>
                </div>

                <div className='space-y-3'>
                    {paymentOptions.map((option) => (
                        <PaymentOption
                            key={option.id}
                            id={option.id}
                            title={option.title}
                            description={option.description}
                            disabled={false}
                            selected={selectedMethod == option.id}
                            onClick={() => setSelectedMethod(option.id as 'qr' | 'bank')}
                            icon={option.icon}
                        />
                    ))}
                </div>
            </div>
            {selectedMethod == 'bank' && (
                <BankTransfer paymentData={paymentData} />
            )}

            {selectedMethod == 'qr' && (
                <QRCode paymentData={paymentData} />
            )}
        </div>
    )
}

function ContractConfirmation({ checked }: { checked: Variable<boolean> }) {
    return (
        <div className='flex items-center gap-4'>
            <Checkbox
                id='terms'
                option={new CheckboxOption(checked)}
                className='shadow-none hover:shadow-none !w-fit !py-0 !px-0 !rounded-md'
            />
            <div className='text-sm text-faint'>
                Prihvatam{' '}
                <a
                    href='/pages/legal/terms-and-conditions'
                    className='text-primary hover:underline'
                    target='_blank'
                    rel='noopener noreferrer'
                >
                    uslove korišćenja
                </a>
                {' '}i{' '}
                <a
                    href='/pages/legal/privacy-policy'
                    className='text-primary hover:underline'
                    target='_blank'
                    rel='noopener noreferrer'
                >
                    politiku privatnosti
                </a>
            </div>
        </div>
    )
}

function SectionTitle({ title }: { title: string }) {
    return (
        <h2 className='text-xl font-semibold leading-none'>{title}</h2>
    )
}

function PaymentNotice() {
    return (
        <div className='bg-yellow-50 border border-yellow-200 px-5 py-4 rounded text-yellow-800 space-y-1.5'>
            <p className='font-semibold text-yellow-700 pb-0.5'>Napomena:</p>
            <p>Uplata mora biti izvršena do 15h narednog radnog dana.</p>
            <p>Molimo uplatite tačan iznos sa navedenim pozivom na broj.</p>
        </div>
    )
}

function PaymentOption({ id, title, description, disabled, selected, onClick, icon }: { id: string, title: string, description: string, disabled: boolean, selected: boolean, onClick: () => void, icon?: React.ReactNode }) {
    return (
        <div
            key={id}
            onClick={onClick}
            className={`flex items-center gap-3.5 p-4 border group rounded transition-all duration-100 ${disabled ? 'bg-secondary opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${selected ? 'border-primary' : ''}`}
        >
            {icon && (
                <div className={`text-icon ${disabled ? '' : 'group-hover:text-primary transition-all duration-200'} ${selected ? 'text-primary' : ''}`}>
                    {icon}
                </div>
            )}
            <div className='space-y-0.5'>
                <div className={`font-medium ${disabled ? '' : 'group-hover:text-primary transition-all duration-200'} ${selected ? 'text-primary' : ''}`}>
                    {title}
                </div>
                <div className='text-sm text-faint'>
                    {description}
                </div>
            </div>
            {selected && !disabled && (
                <CheckCircleIcon className='ml-auto text-primary' />
            )}
        </div>
    )
}