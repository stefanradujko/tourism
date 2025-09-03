import { useState } from 'react'

export default function ApproveButton({
    onClick,
    type = 'button',
    children,
    disabled = false,
    paddingX = '5',
    paddingY = '4',
    className
}: {
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>,
    type?: 'button' | 'submit',
    children: React.ReactNode,
    disabled?: boolean,
    paddingX?: string,
    paddingY?: string,
    className?: string
}) {
    const [isRunning, setIsRunning] = useState(false)
    const isDisabled = disabled || isRunning
    return (
        <button
            type={type}
            disabled={isDisabled}
            onClick={async (e) => {
                if (isDisabled) return
                try {
                    setIsRunning(true)
                    await Promise.resolve(onClick(e))
                } finally {
                    setIsRunning(false)
                }
            }}
            aria-busy={isRunning}
            className={`group relative px-${paddingX} py-${paddingY} bg-gradient-to-br from-green-600 to-green-700 tracking-wide text-white rounded font-semibold ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        >
            <div className={`absolute inset-0 bg-white/15 rounded opacity-0 transition-opacity duration-100 ease-linear ${!isDisabled ? 'group-hover:opacity-100' : ''}`} />
            <div className={`will-change-transform transition-transform duration-100 ease-linear ${!isDisabled ? 'sm:group-hover:scale-105 sm:group-active:scale-95' : ''}`}>
                {children}
            </div>
        </button>
    )
}