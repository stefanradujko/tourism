export default function Tooltip({
    position = 'center',
    offset = 2,
    children,
    ariaLabel,
    className,
}: {
    position?: 'center' | 'left' | 'right',
    offset?: number,
    children: React.ReactNode,
    ariaLabel?: string,
    className?: string,
}) {
    return (
        <aside className={`absolute pointer-events-none group-hover:opacity-100 opacity-0 transition-opacity duration-300 mt-${offset} ${position == 'center' ? 'left-1/2 -translate-x-1/2' : position == 'left' ? 'right-0' : 'left-0'} border bg-white px-3 py-2 rounded shadow z-50 text-sm text-center ${className}`}
            role='tooltip'
            aria-label={ariaLabel}>
            {children}
        </aside>
    )
}