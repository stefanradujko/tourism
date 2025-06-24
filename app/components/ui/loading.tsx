export default function Loading({ className }: { className?: string }) {
    return (
        <div className='h-full w-full flex justify-center items-center'>
            <span className={`animate-spin rounded-full h-14 w-14 border-y-4 border-primary ${className}`} />
        </div>
    )
}