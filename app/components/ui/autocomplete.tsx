import { useState, useRef, useEffect } from 'react'
import { handleClickOutside, SelectOption } from '@/app/lib/utils'
import Loading from '@/app/components/ui/loading'
import TextField from '@/app/components/ui/text-field'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'

export default function Autocomplete({
    options,
    value,
    onChange,
    label,
    ariaLabel,
    centered = false,
    paddingX = '4',
    paddingY = '4',
    className,
    dropdownClassName,
    icon,
}: {
    options: SelectOption<string>[],
    value: string | null,
    onChange: (value: string | null) => void,
    label?: string,
    ariaLabel?: string,
    centered?: boolean,
    paddingX?: string,
    paddingY?: string,
    className?: string,
    dropdownClassName?: string,
    icon?: React.ReactNode,
}) {
    const [inputValue, setInputValue] = useState(value || '')
    const [isOpen, setIsOpen] = useState(false)
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1)
    const [isFocused, setIsFocused] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const filteredOptions = options.filter(option =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
    )

    useEffect(() => {
        setInputValue(value || '')
    }, [value])

    useEffect(() => {
        if (!isOpen) setHighlightedIndex(-1)
    }, [isOpen])

    useEffect(() => {
        return handleClickOutside(dropdownRef, () => setIsOpen(false))
    }, [])

    const handleInputChange = (val: string) => {
        setInputValue(val)
        setIsOpen(true)
        setHighlightedIndex(0)
        if (options.find(option => option.label == val) != null) {
            onChange(val)
        } else {
            onChange(null)
        }
    }

    const handleSelect = (option: SelectOption<string>) => {
        setInputValue(option.label)
        setIsOpen(false)
        setHighlightedIndex(-1)
        onChange(option.value)
    }

    return (
        <div
            className={`relative w-full ${centered ? 'text-center' : ''}`}
            ref={dropdownRef}
            role='combobox'
            aria-controls='autocomplete-listbox'
            aria-expanded={isOpen}
            aria-haspopup='listbox'
            aria-label={ariaLabel}
            onClick={() => setIsOpen(!isOpen)}
        >
            <div className='flex items-center w-full'>
                <div className='w-full relative'>
                    {label && (
                        <label
                            className={`absolute font-semibold text-strong left-4 transition-all duration-200 pointer-events-none
                                ${(isFocused || inputValue) ? 'top-0.5 text-xs' : 'top-1/2 -translate-y-1/2'}
                                ${centered ? 'w-full text-center left-0' : ''}
                            `}
                        >
                            {label}
                        </label>
                    )}
                    <TextField
                        value={inputValue}
                        onChange={handleInputChange}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        className={`w-full px-${paddingX} py-${paddingY} mt-1 text-[17px] ${centered ? 'text-center' : ''} ${className}`}
                        ariaLabel={ariaLabel}
                    />
                </div>
                <div className='ml-[-2.7rem] z-10 cursor-pointer'>
                    {icon ? icon : isOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                </div>
            </div>
            {isOpen && (
                <div className={`absolute z-50 w-full mt-1 bg-white border rounded shadow overflow-hidden ${dropdownClassName}`}>
                    <ul role='listbox' className={`w-full min-h-[2.8rem] max-h-40 overflow-y-auto`}>
                        {options.length == 0 ? (
                            <li className='flex justify-center items-center h-16'>
                                <Loading className='h-7 w-7 border-y-[3px]' />
                            </li>
                        ) : (
                            filteredOptions.map((option, i) => (
                                <li
                                    key={option.value}
                                    role='option'
                                    aria-selected={inputValue == option.label}
                                    className={`px-4 cursor-pointer text-center first:rounded-t last:rounded-b ${option.icon ? 'flex items-center justify-between py-3' : 'py-3.5'} ${i == highlightedIndex ? 'bg-pink-50' : 'hover:bg-zinc-50'}`}
                                    onMouseDown={() => handleSelect(option)}
                                    onMouseEnter={() => setHighlightedIndex(i)}
                                >
                                    {option.label}
                                    <span aria-hidden='true'>{option.icon}</span>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            )}
        </div>
    )
}

