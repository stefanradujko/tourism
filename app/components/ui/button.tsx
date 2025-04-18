export default function Button({
    children,
    type = 'button',
    disabled = false,
    onClick,
    ariaLabel,
    className,
}: {
    children: React.ReactNode,
    type?: 'button' | 'submit',
    disabled?: boolean,
    onClick?: () => void,
    ariaLabel?: string,
    className?: string,
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            className={`w-full px-4 py-3 transition-transform duration-100 ease-linear text-white bg-primary hover:bg-highlight rounded font-semibold tracking-wide ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : 'sm:hover:scale-105 sm:active:scale-100'}`}
            onClick={onClick}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    )
}