'use client'

import { useState, useEffect } from 'react'

export default function AnimatedCounter({ target }: { target: number }) {
    const [count, setCount] = useState(0)

    useEffect(() => {
        const duration = 3000
        const steps = 60
        const increment = target / steps
        const stepDuration = duration / steps

        let currentStep = 0
        const timer = setInterval(() => {
            currentStep++
            if (currentStep <= steps) {
                setCount(Math.floor(increment * currentStep))
            } else {
                setCount(target)
                clearInterval(timer)
            }
        }, stepDuration)

        return () => clearInterval(timer)
    }, [target])

    return <span>{count}</span>
}