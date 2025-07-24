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
            className={`group px-${paddingX} py-${paddingY} bg-gradient-to-b from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 tracking-wide text-white rounded font-semibold ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        >
            <div className='sm:group-hover:scale-105 sm:group-active:scale-95 transition-transform duration-100 ease-linear'>
                {children}
            </div>
        </button>
    )
}