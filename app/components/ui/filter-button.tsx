export default function FilterButton({
    label,
    icon,
    selected,
    onClick,
    className,
    ariaLabel,
    ariaPressed,
}: {
    label: string,
    icon?: React.ReactNode,
    selected: boolean,
    onClick: () => void,
    className?: string,
    ariaLabel?: string,
    ariaPressed?: boolean,
}) {
    return (
        <button
            type='button'
            className={`flex rounded-full hover:shadow-hover justify-center items-center gap-2 font-medium py-3 px-4 shadow transition-all duration-200 ease-linear will-change-transform ${selected ? 'text-white bg-primary scale-[1.02]' : 'bg-white'} ${className}`}
            onClick={onClick}
            aria-label={ariaLabel}
            aria-pressed={ariaPressed}
        >
            <span>{label}</span>
            {icon && <span className={`${selected ? 'text-white' : 'text-primary'} transition-colors duration-200 ease-linear`}>
                {icon}
            </span>}
        </button>
    )
}

export function InstantFilterButton({
    selected,
    onClick,
    children,
    className,
    ariaLabel,
    ariaPressed
}: {
    selected: boolean,
    onClick: () => void,
    children: React.ReactNode,
    className?: string,
    ariaLabel?: string,
    ariaPressed?: boolean
}) {
    return (
        <button
            type='button'
            className={`flex rounded justify-between items-center gap-3 py-4 px-6 border hover:shadow-hover transition-shadow duration-300 ${selected ? 'text-white bg-primary-gradient' : 'bg-white'} ${className}`}
            onClick={onClick}
            aria-label={ariaLabel}
            aria-pressed={ariaPressed}
        >
            {children}
        </button>
    )
}