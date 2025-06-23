export default function Slider({
    min,
    max,
    step,
    value,
    disabled = false,
    onChange,
    ariaLabel,
}: {
    min: number,
    max: number,
    step: number,
    value: number,
    disabled?: boolean,
    onChange: (value: number) => void,
    ariaLabel?: string,
}) {
    return (
        <input
            type='range'
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(parseInt(e.target.value))}
            className={`
                w-full h-2 bg-secondary rounded appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:w-4
                [&::-webkit-slider-thumb]:rounded-full
                ${disabled
                    ? '[&::-webkit-slider-thumb]:bg-secondary'
                    : '[&::-webkit-slider-thumb]:bg-primary-gradient'}
                [&::-moz-range-thumb]:appearance-none
                [&::-moz-range-thumb]:h-4
                [&::-moz-range-thumb]:w-4
                [&::-moz-range-thumb]:rounded-full
                [&::-moz-range-thumb]:border-none
                ${disabled
                    ? '[&::-moz-range-thumb]:bg-secondary'
                    : '[&::-moz-range-thumb]:bg-primary-gradient'}
            `}
            role='slider'
            aria-label={ariaLabel}
        />
    )
}