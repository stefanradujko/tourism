export default function Button({
    children,
    type = 'button',
    disabled = false,
    onClick,
    ariaLabel,
    className,
    paddingX = '4',
    paddingY = '3',
}: {
    children: React.ReactNode,
    type?: 'button' | 'submit',
    disabled?: boolean,
    onClick?: () => void,
    ariaLabel?: string,
    className?: string,
    paddingX?: string,
    paddingY?: string,
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            className={`w-full px-${paddingX} py-${paddingY} transition-all duration-100 ease-linear text-white bg-primary-gradient hover:bg-highlight-gradient rounded font-semibold tracking-wide ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : 'sm:hover:scale-105 sm:active:scale-100'}`}
            onClick={onClick}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    )
}