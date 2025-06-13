import React from 'react'
import TextField from './text-field';

export default function GoogleMap({
    interactive = false,
    latitude,
    longitude,
    onPlaceSelect = () => { },
    className
}: {
    interactive?: boolean,
    latitude: number,
    longitude: number,
    onPlaceSelect?: (lat: number, lng: number) => void,
    className?: string
}) {
    const [inputValue, setInputValue] = React.useState('')
    const [coords, setCoords] = React.useState<{ lat: number, lng: number }>({ lat: latitude, lng: longitude })

    function extractLatLng(url: string): { lat: number, lng: number } | null {
        // Try to match @lat,lng, or /place/lat,lng, or q=lat,lng
        const atMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
        if (atMatch) {
            return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
        }
        const qMatch = url.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/)
        if (qMatch) {
            return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) }
        }
        const placeMatch = url.match(/\/place\/(-?\d+\.\d+),(-?\d+\.\d+)/)
        if (placeMatch) {
            return { lat: parseFloat(placeMatch[1]), lng: parseFloat(placeMatch[2]) }
        }
        return null
    }

    function handleInputChange(value: string) {
        setInputValue(value)
        const extracted = extractLatLng(value)
        if (extracted) {
            setCoords(extracted)
            onPlaceSelect(extracted.lat, extracted.lng)
        }
    }

    return (
        interactive ? (
            <div className={`w-full h-full ${className}`}>
                <TextField
                    placeholder='Kopirajte link lokacije sa Google Mapa'
                    value={inputValue}
                    onChange={(value) => handleInputChange(value)}
                />
                <iframe
                    className='w-full h-full min-h-[350px] rounded shadow'
                    loading='lazy'
                    src={`https://www.google.com/maps?q=${coords.lat},${coords.lng}&z=14&output=embed`}
                />
            </div>
        ) : (
            <iframe
                className={`w-full h-full rounded ${className}`}
                loading='lazy'
                src={`https://www.google.com/maps?q=${latitude},${longitude}&z=14&output=embed`}
            />
        )
    )
}