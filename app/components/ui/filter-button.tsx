export default function FilterButton({
    label,
    icon,
    selected,
    onClick,
    className,
    ariaLabel,
    ariaPressed,
    paddingX = '4',
    paddingY = '3'
}: {
    label: string,
    icon?: React.ReactNode,
    selected: boolean,
    onClick: () => void,
    className?: string,
    ariaLabel?: string,
    ariaPressed?: boolean,
    paddingX?: string,
    paddingY?: string
}) {
    return (
        <button
            type='button'
            className={`flex rounded-full hover:shadow-hover justify-center items-center gap-2 font-medium py-${paddingY} px-${paddingX} shadow transition-all duration-200 ease-linear will-change-transform ${selected ? 'text-white bg-primary scale-105' : 'bg-white'} ${className}`}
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
    paddingX = '6',
    paddingY = '5',
    ariaLabel,
    ariaPressed
}: {
    selected: boolean,
    onClick: () => void,
    children: React.ReactNode,
    className?: string,
    paddingX?: string,
    paddingY?: string,
    ariaLabel?: string,
    ariaPressed?: boolean
}) {
    return (
        <button
            type='button'
            className={`flex rounded justify-between items-center gap-3 py-${paddingY} px-${paddingX} shadow hover:shadow-hover transition-all duration-150 ${selected ? 'text-white bg-primary-gradient' : 'bg-white'} ${className}`}
            onClick={onClick}
            aria-label={ariaLabel}
            aria-pressed={ariaPressed}
        >
            {children}
        </button>
    )
}