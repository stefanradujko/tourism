export default function FilterButton({ label, icon, selected, onClick, className, ariaLabel, ariaPressed }: { label: string, icon?: React.ReactNode, selected: boolean, onClick: () => void, className?: string, ariaLabel?: string, ariaPressed?: boolean }) {
    return (
        <button
            type='button'
            className={`flex items-center gap-2 font-medium rounded-full border p-2.5 px-3 shadow transition-all duration-200 ease-linear ${selected ? 'border-primary text-white bg-primary scale-105' : 'bg-white hover:bg-secondary'} ${className}`}
            onClick={onClick}
            aria-label={ariaLabel}
            aria-pressed={ariaPressed}
        >
            <div>{label}</div>
            {icon && icon}
        </button>
    )
}