import { useState, useRef, useEffect } from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'

export default function Collapsable({
    children,
    title
}: {
    children: React.ReactNode
    title: string
}) {
    const [isOpen, setIsOpen] = useState(true)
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
                className='w-full -mb-0.5 rounded-full flex items-center text-white justify-between bg-primary drop-shadow-faint'
            >
                <div className='w-[35px]' />
                <span className='text-lg font-semibold'>{title}</span>
                {isOpen ? <ExpandMoreIcon fontSize='large' /> : <ExpandLessIcon fontSize='large' />}
            </button>
            <div
                ref={contentRef}
                style={{ height: height != undefined ? `${height}px` : 'auto' }}
                className={`bg-white w-[93%] sm:w-[96%] mx-auto overflow-hidden transition-all duration-300 ease-in-out border rounded-b shadow`}
            >
                <div ref={innerContentRef}>
                    {children}
                </div>
            </div>
        </div>
    )
}