export default function TextField({
    onChange,
    value,
    label,
    placeholder,
    isError,
    ariaLabel,
}: {
    onChange: (value: string) => void,
    value: string,
    label?: string,
    placeholder?: string,
    isError?: boolean,
    ariaLabel?: string,
}) {
    return (
        <div className='relative'>
            {label && <span className='absolute left-3 top-1/2 -translate-y-1/2 text-faint'>{label}</span>}
            <input
                value={value}
                className={`w-full shadow border rounded hover:shadow-hover hover:border-primary px-3 py-3 pl-8 transition-colors focus:border-primary ${isError ? 'border-red-500 hover:border-red-500 focus:border-red-500' : ''}`}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                role='textbox'
                aria-invalid={isError ? 'true' : 'false'}
                aria-label={ariaLabel}
            />
        </div>
    );
}