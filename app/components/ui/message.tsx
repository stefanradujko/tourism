import InfoRoundedIcon from '@mui/icons-material/Info'
import ErrorIcon from '@mui/icons-material/Error'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import Underline from '@/app/components/ui/underline'

export default function Message({ title, message, type }: { title?: string, message?: string, type: 'success' | 'error' | 'info' }) {
    const icon = {
        success: <CheckCircleRoundedIcon style={{ fontSize: '4rem' }} className='text-green-500' />,
        error: <ErrorIcon style={{ fontSize: '4rem' }} className='text-red-500' />,
        info: <InfoRoundedIcon style={{ fontSize: '4rem' }} className='text-primary' />
    }

    const getDescriptionText = () => {
        switch (type) {
            case 'success':
                return 'Uspešno izvršena operacija.'
            case 'error':
                return 'Došlo je do greške prilikom izvršavanja.'
            case 'info':
                return 'Obaveštavamo Vas o sledećem:'
            default:
                return ''
        }
    }

    return (
        <div className='w-full h-full flex justify-center items-center'>
            <div className='w-full max-w-md rounded bg-white shadow-hover p-8 md:p-10 transition-all duration-200 text-center space-y-7'>
                <div className='text-center space-y-4'>
                    <h1 className='text-4xl font-bold w-fit mx-auto'>
                        {title}
                        <Underline className='mt-1' />
                    </h1>
                    <p className='text-faint text-sm'>
                        {getDescriptionText()}
                    </p>
                </div>

                <div className='flex justify-center py-4'>
                    <div aria-hidden='true'>
                        {icon[type]}
                    </div>
                </div>

                <div className='text-lg font-medium'>{message}</div>
            </div>
        </div>
    )
}