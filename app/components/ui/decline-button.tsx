export default function DeclineButton({
    onClick, type = 'button',
    children,
    className,
    disabled = false,
    paddingX = '4',
    paddingY = '3'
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
            className={`px-${paddingX} py-${paddingY} bg-red-600 text-white rounded hover:scale-105 active:scale-100 transition-transform duration-100 ease-linear font-semibold shadow ${disabled ? 'opacity-50 cursor-not-allowed' : 'sm:hover:scale-105 sm:active:scale-100'} ${className}`}
        >
            {children}
        </button>
    )
}