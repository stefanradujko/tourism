export default function FilterButton({ label, icon, selected, onClick, className }: { label: string, icon?: React.ReactNode, selected: boolean, onClick: () => void, className?: string }) {
    return (
        <button
            type='button'
            className={`flex items-center gap-2 rounded p-2.5 border shadow transition-all duration-300 ease-out ${selected ? 'border-primary text-white bg-primary' : 'bg-secondary hover:bg-zinc-200'} ${className}`}
            onClick={onClick}
        >
            <div>{label}</div>
            {icon && icon}
        </button>
    )
}