export default function ApproveButton({
    onClick,
    type = 'button',
    children,
    disabled = false,
    paddingX = '4',
    paddingY = '3',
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
            className={`px-${paddingX} py-${paddingY} bg-green-600 text-white rounded hover:scale-105 active:scale-100 transition-transform duration-100 ease-linear font-semibold shadow ${disabled ? 'opacity-50 cursor-not-allowed' : 'sm:hover:scale-105 sm:active:scale-100'} ${className}`}
        >
            {children}
        </button>
    )
}