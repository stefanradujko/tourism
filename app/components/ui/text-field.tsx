'use client'

export default function TextField<T extends string | number>({
    type = 'text',
    onChange,
    value,
    label,
    placeholder,
    isError,
    className,
    ariaLabel,
}: {
    type?: 'text' | 'number',
    onChange: (value: T) => void,
    value: T,
    label?: string,
    placeholder?: string,
    isError?: boolean,
    className?: string,
    ariaLabel?: string,
}) {
    const isValidNumber = (str: string) => /^\d+$/.test(str)

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = event.target.value
        if (type == 'number') {
            if (isValidNumber(inputValue)) {
                onChange(parseInt(inputValue) as T);
            }
        } else {
            onChange(inputValue as T);
        }
    }

    return (
        <div className='relative'>
            {label && <span className='absolute left-3 top-1/2 -translate-y-1/2 text-faint'>{label}</span>}
            <input
                value={value}
                type={type}
                className={`w-full shadow border rounded hover:shadow-hover hover:border-primary px-4 py-3 transition-colors focus:border-primary ${label ? 'pl-8' : ''} ${isError ? 'border-red-500 hover:border-red-500 focus:border-red-500' : ''} ${className}`}
                placeholder={placeholder}
                onChange={handleChange}
                role='textbox'
                aria-invalid={isError ? 'true' : 'false'}
                aria-label={ariaLabel}
            />
        </div>
    )
}