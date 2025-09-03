import ErrorIcon from '@mui/icons-material/Error'
import CloseIcon from '@mui/icons-material/Close'

export default function Alert({
    enabled,
    message,
    onClose,
    className,
}: {
    enabled: boolean,
    message: string,
    onClose: () => void
    className?: string,
}) {
    return (
        enabled && (
            <aside
                className={`absolute mt-0.5 left-1/2 -translate-x-1/2 flex items-center gap-2.5 text-red-400 bg-zinc-700 py-2.5 px-3 rounded z-40 font-medium ${className}`}
                role='alert'
                aria-live='assertive'
            >
                <ErrorIcon aria-hidden='true' />
                <span className='text-white'>{message}</span>
                <button
                    onClick={onClose}
                    className='rounded-full hover:bg-red-400/30 p-1'
                    aria-label='Zatvori obaveštenje'
                >
                    <CloseIcon fontSize='small' />
                </button>
            </aside>
        )
    )
}