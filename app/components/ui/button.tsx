export default function Button({
    children,
    type = 'button',
    disabled = false,
    onClick,
    ariaLabel,
    className,
    paddingX = '4',
    paddingY = '4',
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
            className={`group w-full px-${paddingX} py-${paddingY} text-white bg-primary-gradient hover:bg-highlight-gradient rounded font-semibold tracking-wide ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={onClick}
            aria-label={ariaLabel}
        >
            <div className='sm:group-hover:scale-105 sm:group-active:scale-95 transition-all duration-150 ease-linear'>
                {children}
            </div>
        </button>
    )
}