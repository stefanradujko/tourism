import { clsx } from "clsx";

export default function Button({ children, type = 'button', disabled = false, onClick, className }: { children: React.ReactNode, type?: 'button' | 'submit', disabled?: boolean, onClick?: () => void, className?: string }) {
    return (
        <button
            type={type}
            disabled={disabled}
            className={clsx(
                "px-4 py-3 transition-transform duration-100 ease-linear hover:scale-105 active:scale-100 text-white bg-primary hover:bg-pink-700 rounded-lg font-medium",
                className
            )}
            onClick={onClick}
        >
            {children}
        </button>
    );
}