export default function ApproveButton({
    onClick,
    type = 'button',
    children,
    disabled = false,
    paddingX = '5',
    paddingY = '4',
    className
}: {
    onClick: () => void,
    type?: 'button' | 'submit',
    children: React.ReactNode,
    disabled?: boolean,
    paddingX?: string,
    paddingY?: string,
    className?: string
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            onClick={onClick}
            className={`group px-${paddingX} py-${paddingY} bg-gradient-to-b from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 tracking-wide text-white rounded font-semibold ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        >
            <div className='sm:group-hover:scale-105 sm:group-active:scale-95 transition-transform duration-100 ease-linear'>
                {children}
            </div>
        </button>
    )
}