export default function Message({ title, message, icon }: { title?: string, message?: string, icon?: React.ReactNode }) {
    return (
        <div className='w-full h-full flex justify-center items-center'>
            <div className='w-full max-w-md p-7 bg-white rounded shadow text-center space-y-6'>
                <div className='flex justify-center' aria-hidden='true'> {icon} </div>
                <div className='text-3xl font-bold text-primary'> {title} </div>
                <div className='text-xl medium'>{message}</div>
            </div>
        </div>
    )
}