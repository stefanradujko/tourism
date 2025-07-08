export default function DropdownMenu({
    items,
    className,
    isOpen,
}: {
    items: React.ReactNode[],
    className?: string,
    isOpen: boolean,
}) {
    return (
        <div className={`xl:group-hover:inline-grid xl:pointer-events-none xl:group-hover:pointer-events-auto xl:opacity-0 xl:group-hover:opacity-100 ${isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'} absolute top-full z-50 backdrop-blur-md bg-white/95 rounded shadow grid grid-cols-2 xl:grid-cols-none xl:grid-flow-col gap-3 p-3.5 transition-opacity sm:duration-200 ease-linear overflow-y-auto max-h-[70vh] ${className}`}>
            {items.map((item, index) => (
                item && <div key={index} className='w-32 h-24 sm:w-40 sm:h-32 rounded overflow-hidden hover:shadow-hover hover:bg-white transition-all duration-150 ease-linear hover:scale-[1.02] active:scale-[0.98]'>
                    {item}
                </div>
            ))}
        </div>
    )
}