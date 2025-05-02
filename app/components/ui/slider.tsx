export default function Slider({
    min,
    max,
    step,
    value,
    onChange,
    ariaLabel,
}: {
    min: number,
    max: number,
    step: number,
    value: number,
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
            onChange={(e) => onChange(parseInt(e.target.value))}
            className='w-full h-2 bg-secondary rounded appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary'
            role='slider'
            aria-label={ariaLabel}
        />
    )
}