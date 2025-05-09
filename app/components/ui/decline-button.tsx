export default function DeclineButton({
    onClick, type = 'button',
    children,
    className,
    disabled = false
}: {
    onClick: () => void,
    type?: 'button' | 'submit',
    children: React.ReactNode,
    className?: string,
    disabled?: boolean
}) {
    return (
        <button
            onClick={onClick}
            type={type}
            className={`px-4 py-3 bg-red-600 text-white rounded hover:scale-105 active:scale-100 transition-transform duration-100 ease-linear font-semibold shadow ${disabled ? 'opacity-50 cursor-not-allowed' : 'sm:hover:scale-105 sm:active:scale-100'} ${className}`}
        >
            {children}
        </button>
    )
}