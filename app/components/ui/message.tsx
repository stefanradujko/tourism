import InfoRoundedIcon from '@mui/icons-material/Info'
import ErrorIcon from '@mui/icons-material/Error'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'

export default function Message({ title, message, type }: { title?: string, message?: string, type: 'success' | 'error' | 'info' }) {
    const icon = {
        success: <CheckCircleRoundedIcon style={{ fontSize: '3.5rem' }} className='text-green-500' />,
        error: <ErrorIcon style={{ fontSize: '3.5rem' }} className='text-red-500' />,
        info: <InfoRoundedIcon style={{ fontSize: '3.5rem' }} className='text-blue-500' />
    }

    return (
        <div className='w-full h-full flex justify-center items-center'>
            <div className='w-full max-w-md p-7 bg-white rounded shadow text-center space-y-6'>
                <div className='flex justify-center' aria-hidden='true'> {icon[type]} </div>
                <div className='text-3xl font-bold text-primary'> {title} </div>
                <div className='text-xl medium'>{message}</div>
            </div>
        </div>
    )
}