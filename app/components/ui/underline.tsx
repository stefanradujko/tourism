
export default function Underline({
    className
}: {
    className?: string
}) {
    return (
        <div className={`w-[85%] h-[3px] bg-primary-gradient rounded mx-auto ${className}`} aria-hidden='true' role='presentation' />
    )
}

export function MovingUnderline({
    className
}: {
    className?: string
}) {
    return (
        <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-[3px] bg-primary rounded-full transition-all duration-700 group-hover:w-full ${className}`} aria-hidden='true' />
    )
}
