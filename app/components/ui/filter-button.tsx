export default function FilterButton({
    horizontal = true,
    label,
    icon,
    selected,
    onClick,
    className,
    ariaLabel,
    ariaPressed,
    paddingX = '3',
    paddingY = '2.5'
}: {
    horizontal?: boolean,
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
            className={`flex ${horizontal ? 'flex-row rounded-full' : 'flex-col rounded'} justify-center items-center gap-2 font-medium py-${paddingY} px-${paddingX} shadow transition-all duration-200 ease-linear ${selected ? 'text-white bg-primary scale-105' : 'bg-white hover:bg-secondary'} ${className}`}
            onClick={onClick}
            aria-label={ariaLabel}
            aria-pressed={ariaPressed}
        >
            {horizontal && <div>{label}</div>}
            {icon && <span className={`${selected ? 'text-white' : 'text-primary'} transition-colors duration-200 ease-linear`}>{icon}</span>}
            {!horizontal && <div>{label}</div>}
        </button>
    )
}