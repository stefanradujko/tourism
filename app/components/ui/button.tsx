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
            className={`relative group w-full px-4 py-4 text-white bg-primary-gradient rounded font-semibold tracking-wide ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={onClick}
            aria-label={ariaLabel}
        >
            <div className={`absolute inset-0 bg-white/10 rounded opacity-0 transition-opacity duration-150 ease-linear ${!disabled ? 'group-hover:opacity-100' : ''}`} />
            <div className={`will-change-transform transition-all duration-150 ease-linear ${!disabled ? 'sm:group-hover:scale-105 sm:group-active:scale-95' : ''}`}>
                {children}
            </div>
        </button>
    )
}