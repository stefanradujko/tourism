
export default function Underline({ className }: { className?: string }) {
    return (
        <div className={`w-[85%] h-[3px] bg-primary rounded mx-auto ${className}`} aria-hidden='true' role='presentation' />
    )
}
