'use client'

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'

export default function ScrollIndicator() {
    const handleScrollDown = () => {
        window.scrollTo({
            top: window.innerHeight,
            behavior: 'smooth'
        })
    }

    return (
        <button
            onClick={handleScrollDown}
            className='animate-bounce'
            aria-label='Scroll down to see more content'
        >
            <KeyboardArrowDownIcon className='text-white' fontSize='large' />
        </button>
    )
}
