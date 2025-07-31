export default function Tooltip({
    position = 'center',
    children,
    ariaLabel,
    className,
}: {
    position?: 'center' | 'left' | 'right',
    children: React.ReactNode,
    ariaLabel?: string,
    className?: string,
}) {
    return (
        <aside className={`absolute pointer-events-none group-hover:opacity-100 opacity-0 transition-opacity duration-300 mt-2 ${position == 'center' ? 'left-1/2 -translate-x-1/2' : position == 'left' ? 'right-0' : 'left-0'} bg-zinc-700 px-4 py-3 rounded shadow z-50 text-white text-sm text-center ${className}`}
            role='tooltip'
            aria-label={ariaLabel}>
            {children}
        </aside>
    )
}