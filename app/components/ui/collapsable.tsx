import { useState, useRef, useEffect } from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'

export default function Collapsable({
    children,
    title,
    open = true
}: {
    children: React.ReactNode
    title: string
    open?: boolean
}) {
    const [isOpen, setIsOpen] = useState(open)
    const [height, setHeight] = useState<number | undefined>(undefined)
    const contentRef = useRef<HTMLDivElement>(null)
    const innerContentRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!contentRef.current || !innerContentRef.current) return

        const updateHeight = () => {
            if (isOpen && innerContentRef.current) {
                setHeight(innerContentRef.current.scrollHeight)
            } else {
                setHeight(0)
            }
        }

        updateHeight()

        const resizeObserver = new ResizeObserver(updateHeight)
        resizeObserver.observe(innerContentRef.current)

        return () => {
            resizeObserver.disconnect()
        }
    }, [isOpen])

    return (
        <div>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className='w-full flex items-center justify-between py-2 px-4 text-primary bg-white rounded border hover:shadow-hover transition-all duration-300 relative z-10'
            >
                <div className='w-[35px]' />
                <span className='text-lg font-bold tracking-wide'>{title}</span>
                <div className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                    <ExpandMoreIcon fontSize='medium' className='text-primary' />
                </div>
            </button>
            <div
                ref={contentRef}
                style={{ height: height != undefined ? `${height}px` : 'auto' }}
                className={`bg-white w-[93%] sm:w-[97%] mx-auto overflow-hidden transition-all duration-300 ease-in-out border rounded-b -mt-1`}
            >
                <div ref={innerContentRef}>
                    {children}
                </div>
            </div>
        </div>
    )
}