export default function Tab({ label, icon, selected, onClick, className }: { label: string, icon?: React.ReactNode, selected: boolean, onClick: () => void, className?: string }) {
    return (
        <button
            type='button'
            onClick={onClick}
            className={`flex items-center justify-center gap-2 px-5 py-3 rounded hover:scale-105 font-semibold transition-all duration-150 ease-out ${selected ? 'text-primary bg-white shadow' : 'text-faint bg-secondary hover:text-primary'} ${className}`}
        >
            {label}
            {icon && icon}
        </button>
    )
}