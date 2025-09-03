import { useState } from 'react'

export default function DeclineButton({
    onClick, type = 'button',
    children,
    className,
    disabled = false,
    paddingX = '5',
    paddingY = '4'
}: {
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>,
    type?: 'button' | 'submit',
    children: React.ReactNode,
    className?: string,
    disabled?: boolean,
    paddingX?: string,
    paddingY?: string
}) {
    const [isRunning, setIsRunning] = useState(false)
    const isDisabled = disabled || isRunning
    return (
        <button
            onClick={async (e) => {
                if (isDisabled) return
                try {
                    setIsRunning(true)
                    await Promise.resolve(onClick(e))
                } finally {
                    setIsRunning(false)
                }
            }}
            type={type}
            disabled={isDisabled}
            aria-busy={isRunning}
            className={`group relative px-${paddingX} py-${paddingY} bg-gradient-to-br from-red-600 to-red-700 tracking-wide text-white rounded font-semibold ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        >
            <div className={`absolute inset-0 bg-white/15 rounded opacity-0 transition-opacity duration-100 ease-linear ${!isDisabled ? 'group-hover:opacity-100' : ''}`} />
            <div className={`will-change-transform transition-transform duration-100 ease-linear ${!isDisabled ? 'sm:group-hover:scale-105 sm:group-active:scale-95' : ''}`}>
                {children}
            </div>
        </button>
    )
}