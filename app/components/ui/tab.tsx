export default function Tab({
    label,
    icon,
    selected,
    onClick,
    className,
    paddingX = '5',
    paddingY = '4'
}: {
    label: string,
    icon?: React.ReactNode,
    selected: boolean,
    onClick: () => void, className?: string,
    paddingX?: string,
    paddingY?: string
}) {
    return (
        <button
            type='button'
            onClick={onClick}
            className={`flex text-base items-center justify-center gap-2 px-${paddingX} py-${paddingY} rounded hover:scale-105 font-semibold transition-all duration-150 ease-out ${selected ? 'text-primary bg-white shadow' : 'text-faint bg-faint-gradient hover:text-primary'} ${className}`}
        >
            {label}
            {icon && icon}
        </button>
    )
}