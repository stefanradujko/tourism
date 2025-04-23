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

    useEffect(() => {
        if (contentRef.current) {
            setHeight(isOpen ? contentRef.current.scrollHeight : 0)
        }
    }, [isOpen])

    return (
        <div>
            <button
                type='button'
                onClick={() => setIsOpen(!isOpen)}
                className='w-full p-2 -mb-0.5 rounded-full flex items-center text-white justify-between bg-primary drop-shadow-faint'
            >
                <div className='w-[35px]' />
                <span className='text-xl font-bold'>{title}</span>
                {isOpen ? <ExpandMoreIcon fontSize='large' /> : <ExpandLessIcon fontSize='large' />}
            </button>
            <div
                ref={contentRef}
                style={{ height: height != undefined ? `${height}px` : 'auto' }}
                className={`overflow-hidden transition-all duration-300 ease-in-out`}
            >
                <div className='border w-[97%] mx-auto shadow-hover'>
                    {children}
                </div>
            </div>
            <button type='button' onClick={() => setIsOpen(!isOpen)} className='bg-primary rounded-full -mt-0.5 w-full h-12 drop-shadow-faint' />
        </div>
    )
}