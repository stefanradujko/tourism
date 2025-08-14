export default function Loading({ className }: { className?: string }) {
    return (
        <div className='min-h-screen bg-gray-50 py-8 px-4 flex items-center justify-center'>
            <div className='text-center'>
                <div className={`animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4 ${className}`}></div>
                <p className='text-faint'>Učitavanje podataka...</p>
            </div>
        </div>
    )
}