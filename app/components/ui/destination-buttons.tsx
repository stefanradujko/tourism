'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Button from './button'
import CelebrationIcon from '@mui/icons-material/Celebration'
import DownhillSkiingIcon from '@mui/icons-material/DownhillSkiing'
import React from 'react'

export default function DestinationButtons() {
    const router = useRouter()
    const [loadingHref, setLoadingHref] = useState<string | null>(null)

    const handleClick = (href: string) => {
        setLoadingHref(href)
        router.push(href)
    }

    const items = [
        { href: '/pages/offers/new-year', icon: CelebrationIcon, text: 'Sve Ponude Za Doček 2026.' },
        { href: '/pages/offers/winter', icon: DownhillSkiingIcon, text: 'Sve Ponude Za Zimovanje' },
    ]

    return (
        <div className='flex justify-center gap-12'>
            {items.map((item, index) => (
                <div className='block w-fit' key={index}>
                    <Button
                        className='!px-6'
                        disabled={loadingHref == item.href}
                        onClick={() => handleClick(item.href)}
                    >
                        <div className='flex items-center gap-1.5 text-base'>
                            {item.text}
                            {React.createElement(item.icon, { className: `text-white ${loadingHref == item.href ? 'opacity-30' : ''}` })}
                        </div>
                    </Button>
                </div>
            ))}
        </div>
    )
}
