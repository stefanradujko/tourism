import InfoRoundedIcon from '@mui/icons-material/Info'
import ErrorIcon from '@mui/icons-material/Error'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import Underline from '@/app/components/ui/underline'

export default function Message({
    title,
    message,
    type,
}: {
    title: string
    message: string
    type: 'success' | 'error' | 'info'
}) {
    const iconConfig = {
        success: {
            icon: CheckCircleRoundedIcon,
            color: 'text-emerald-500',
            bgColor: 'bg-emerald-50',
        },
        error: {
            icon: ErrorIcon,
            color: 'text-red-500',
            bgColor: 'bg-red-50',
        },
        info: {
            icon: InfoRoundedIcon,
            color: 'text-primary',
            bgColor: 'bg-pink-50',
        }
    }

    const currentConfig = iconConfig[type]

    const getDescriptionText = () => {
        switch (type) {
            case 'success':
                return 'Uspešno izvršena operacija.'
            case 'error':
                return 'Došlo je do greške prilikom izvršavanja.'
            case 'info':
                return 'Obaveštavamo Vas o sledećem:'
        }
    }

    return (
        <div className='w-full h-full flex justify-center items-center'>
            <div className='w-full max-w-md min-w-96 p-6 md:p-8 space-y-5 bg-white border rounded text-center relative overflow-hidden'>
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-primary`} />
                <div className={`flex justify-center items-center ${currentConfig.bgColor} w-16 h-16 md:w-20 md:h-20 rounded-full mx-auto`}>
                    <currentConfig.icon className={`${currentConfig.color}`} style={{ fontSize: '2.5rem' }} aria-hidden='true' />
                </div>
                <div className='space-y-4'>
                    <h1 className='text-2xl font-bold w-fit mx-auto'>
                        {title}
                        <Underline className='mt-1' />
                    </h1>
                    <p className='text-faint text-sm'>
                        {getDescriptionText()}
                    </p>
                </div>
                <div className='text-base font-medium'>
                    {message}
                </div>
            </div>
        </div>
    )
}