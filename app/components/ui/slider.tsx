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
    value: string,
    onChange: (value: string) => void,
    ariaLabel?: string,
}) {
    return (
        <input
            type='range'
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className='w-full h-2 bg-secondary rounded appearance-none cursor-pointer'
            role='slider'
            aria-label={ariaLabel}
        />
    );
}