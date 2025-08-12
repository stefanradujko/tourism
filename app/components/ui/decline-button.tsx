export default function DeclineButton({
    onClick, type = 'button',
    children,
    className,
    disabled = false,
    paddingX = '5',
    paddingY = '4'
}: {
    onClick: () => void,
    type?: 'button' | 'submit',
    children: React.ReactNode,
    className?: string,
    disabled?: boolean,
    paddingX?: string,
    paddingY?: string
}) {
    return (
        <button
            onClick={onClick}
            type={type}
            className={`group relative px-${paddingX} py-${paddingY} bg-gradient-to-b from-red-600 to-red-700 tracking-wide text-white rounded font-semibold ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        >
            <div className='absolute inset-0 bg-white/15 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-150 ease-linear' />
            <div className='sm:group-hover:scale-105 sm:group-active:scale-95 will-change-transform transition-transform duration-100 ease-linear'>
                {children}
            </div>
        </button>
    )
}