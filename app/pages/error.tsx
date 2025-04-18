'use client'

export default function ErrorBoundry() {
    return (
        <div className='h-full w-full flex flex-col items-center justify-center gap-8'>
            <div className='text-6xl font-bold text-red-600'>
                Greška!
            </div>
            <div className='text-4xl font-bold'>
                Molimo pokušajte ponovo!
            </div>
        </div>
    )
}