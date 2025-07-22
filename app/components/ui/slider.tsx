import { useEffect, useRef, useState } from 'react'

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

export function MultiRangeSlider({
    min,
    max,
    step,
    minValue,
    maxValue,
    onRangeChange,
    ariaLabel,
}: {
    min: number,
    max: number,
    step: number,
    minValue: number,
    maxValue: number,
    onRangeChange: (minValue: number, maxValue: number) => void,
    ariaLabel?: string,
}) {
    const [minVal, setMinVal] = useState(minValue)
    const [maxVal, setMaxVal] = useState(maxValue)
    const minValRef = useRef<HTMLInputElement>(null)
    const maxValRef = useRef<HTMLInputElement>(null)
    const range = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setMinVal(minValue)
        setMaxVal(maxValue)
    }, [minValue, maxValue])

    useEffect(() => {
        const getPercent = (value: number) => Math.round(((value - min) / (max - min)) * 100);
        if (range.current) {
            const minPercent = getPercent(minVal);
            const maxPercent = getPercent(maxVal);
            range.current.style.left = `${minPercent}%`;
            range.current.style.width = `${maxPercent - minPercent}%`;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [min, max])

    const handleMinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(event.target.value)
        let newMinVal = value
        let newMaxVal = maxVal

        // If min thumb would cross over max thumb, push max thumb forward
        if (newMinVal >= maxVal) {
            newMinVal = Math.min(value, max - step)
            newMaxVal = Math.min(newMinVal + step, max)
        } else {
            // Normal case: just ensure min doesn't get too close to max
            newMinVal = Math.min(value, maxVal - step)
        }

        setMinVal(newMinVal)
        setMaxVal(newMaxVal)
        onRangeChange(newMinVal, newMaxVal)
    }

    const handleMaxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(event.target.value)
        let newMinVal = minVal
        let newMaxVal = value

        // If max thumb would cross under min thumb, push min thumb backward
        if (newMaxVal <= minVal) {
            newMaxVal = Math.max(value, min + step)
            newMinVal = Math.max(newMaxVal - step, min)
        } else {
            // Normal case: just ensure max doesn't get too close to min
            newMaxVal = Math.max(value, minVal + step)
        }

        setMinVal(newMinVal)
        setMaxVal(newMaxVal)
        onRangeChange(newMinVal, newMaxVal)
    }

    return (
        <div className='relative'>
            <input
                type='range'
                min={min}
                max={max}
                step={step}
                value={minVal}
                ref={minValRef}
                onChange={handleMinChange}
                className={`
                    absolute h-2 w-full outline-none z-10 appearance-none bg-transparent pointer-events-none
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:pointer-events-auto
                    [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:w-5
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-webkit-slider-thumb]:border-none
                    [&::-webkit-slider-thumb]:bg-primary-gradient [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:hover:scale-110
                    [&::-moz-range-thumb]:appearance-none
                    [&::-moz-range-thumb]:pointer-events-auto
                    [&::-moz-range-thumb]:h-5
                    [&::-moz-range-thumb]:w-5
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:border-none
                    [&::-moz-range-thumb]:bg-primary-gradient [&::-moz-range-thumb]:shadow-md
                `}
                aria-label={`${ariaLabel} minimum value`}
            />
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={maxVal}
                ref={maxValRef}
                onChange={handleMaxChange}
                className={`
                    absolute h-2 w-full outline-none z-20 appearance-none bg-transparent pointer-events-none
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:pointer-events-auto
                    [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:w-5
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-webkit-slider-thumb]:border-none
                    [&::-webkit-slider-thumb]:bg-primary-gradient [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:hover:scale-110
                    [&::-moz-range-thumb]:appearance-none
                    [&::-moz-range-thumb]:pointer-events-auto
                    [&::-moz-range-thumb]:h-5
                    [&::-moz-range-thumb]:w-5
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:border-none
                    [&::-moz-range-thumb]:bg-primary-gradient [&::-moz-range-thumb]:shadow-md
                `}
                aria-label={`${ariaLabel} maximum value`}
            />

            <div className='relative z-0'>
                <div className='absolute w-full h-2 bg-white rounded-full' />
                <div
                    ref={range}
                    className='absolute h-2 z-10 bg-gray-200'
                />
            </div>
        </div>
    )
}