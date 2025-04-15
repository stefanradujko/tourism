export default function Tooltip({
    children,
    ariaLabel,
    className,
}: {
    children: React.ReactNode,
    ariaLabel?: string,
    className?: string,
}) {
    return (
        <aside className={`absolute mt-2 left-1/2 -translate-x-1/2 border bg-white px-3 py-2 rounded shadow z-50 text-sm text-center ${className}`}
            role='tooltip'
            aria-label={ariaLabel}>
            {children}
        </aside>
    );
}