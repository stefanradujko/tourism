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
        <div className={`xl:group-hover:inline-grid xl:pointer-events-none xl:group-hover:pointer-events-auto xl:opacity-0 xl:group-hover:opacity-100 ${isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'} absolute top-full z-50 bg-white border border-t-0 grid gap-3.5 p-3.5 transition-opacity sm:duration-200 ease-linear overflow-y-auto max-h-[70vh] rounded-b font-medium text-[0.95rem] leading-normal ${className}`}>
            {items.map((item, index) => (
                item && <div key={index} className='w-28 h-24 sm:w-32 sm:h-28 rounded overflow-hidden hover:shadow-hover hover:bg-white will-change-transform transition-all duration-200 ease-linear hover:scale-[1.02] active:scale-[0.98]'>
                    {item}
                </div>
            ))}
        </div>
    )
}