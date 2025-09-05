'use client'

import EuroIcon from '@mui/icons-material/Euro'
import RemoveIcon from '@mui/icons-material/Remove'
import Select from '@/app/components/ui/select'
import { CheckboxOption, Variable, PropertyWithLocationData, createEmptyChildPrice, createEmptyDescription, createEmptyImage, createEmptyPrice, createEmptyRoomType, createEmptyTour, createEmptyTourRoom } from '@/app/lib/utils'
import { useState, useRef, MutableRefObject, useEffect, useMemo, useCallback } from 'react'
import { upsert, upsertImages } from '@/app/api/actions/upsert'
import ClearIcon from '@mui/icons-material/Clear'
import { useRouter } from 'next/navigation'
import RichTextEditor from '@/app/components/ui/rich-text-editor'
import DatePicker from '@/app/components/ui/date-picker'
import TextField from '@/app/components/ui/text-field'
import Rating from '@/app/components/ui/rating'
import { mealOptions, offerOptions, propertyAmenities, propertyTypeOptions, roomAmenities, transportOptions, Option, tourTransportOptions } from '@/app/lib/options'
import { JSONContent } from '@tiptap/react'
import dayjs, { Dayjs } from 'dayjs'
import { Property, Room_Type, Tour, Image, PropertyType, Tour_Room, Price, Child_Price, Transport } from '@prisma/client'
import Collapsable from '@/app/components/ui/collapsable'
import AddIcon from '@mui/icons-material/Add'
import DeclineButton from '@/app/components/ui/decline-button'
import ApproveButton from '@/app/components/ui/approve-button'
import Tooltip from '@/app/components/ui/tooltip'
import Checkbox from '@/app/components/ui/checkbox'
import React from 'react'
import Alert from '@/app/components/ui/alert'
import ChildFriendlyIcon from '@mui/icons-material/ChildFriendly'
import SaveAltIcon from '@mui/icons-material/SaveAlt'
import Slider from '@/app/components/ui/slider'
import Tab from '@/app/components/ui/tab'
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks'
import Button from '@/app/components/ui/button'
import FilterButton from '@/app/components/ui/filter-button'
import GoogleMap from '@/app/components/ui/map'
import ConfirmationDialog from '@/app/components/ui/confirmation-dialog'
import Underline from '@/app/components/ui/underline'
import Autocomplete from '@/app/components/ui/autocomplete'

export default function Style({ paramProperty, paramImages, paramTours, paramRooms, paramTourRooms, paramPrices, paramChildPrices, locationData }: { paramProperty: Property, paramImages: Image[], paramTours: Tour[], paramRooms: Room_Type[], paramTourRooms: Tour_Room[], paramPrices: Price[], paramChildPrices: Child_Price[], locationData: { id: string, value: string, country_id: string | null, country_name: string | null }[] }) {
    const property = useRef<PropertyWithLocationData>({
        ...paramProperty,
        country: locationData.length > 0 ? locationData[0].country_name || '' : '',
        location: locationData.length > 0 ? locationData[0].value || '' : ''
    })
    const images = useRef<Image[]>(paramImages)
    const tours = useRef<Tour[]>(paramTours)
    const rooms = useRef<Room_Type[]>(paramRooms)
    const tourRooms = useRef<Tour_Room[]>(paramTourRooms)
    const prices = useRef<Price[]>(paramPrices)
    const childPrices = useRef<Child_Price[]>(paramChildPrices)

    const [currentTour, setCurrentTour] = useState<number | undefined>(undefined)

    const router = useRouter()

    const [pending, setPending] = useState<boolean>(false)
    const [alert, setAlert] = useState<boolean>(false)
    const alertMessage = useRef<string>('')

    // Handle creating new tour rooms when rooms or tours change
    const tourRoomsChangeCallback = () => {
        const newTourRooms: Tour_Room[] = []
        const updatedTourRooms: Tour_Room[] = []

        // Create a map of valid room-tour combinations
        const validCombinations = new Set<string>()
        tours.current.forEach(tour => {
            rooms.current.forEach(room => {
                validCombinations.add(`${room.id}-${tour.id}`)
            })
        })

        // Filter out tour rooms that no longer have valid combinations
        tourRooms.current.forEach(tr => {
            if (validCombinations.has(`${tr.room_id}-${tr.tour_id}`)) {
                updatedTourRooms.push(tr)
            }
        })

        // Create new tour rooms for missing combinations
        tours.current.forEach(tour => {
            rooms.current.forEach(room => {
                const exists = tourRooms.current.some(tr => tr.room_id == room.id && tr.tour_id == tour.id)

                if (!exists) {
                    const newTourRoom: Tour_Room = createEmptyTourRoom(tour.id, room.id)
                    newTourRooms.push(newTourRoom)
                    updatedTourRooms.push(newTourRoom)
                }
            })
        })

        // Update tour rooms if there are any changes
        if (newTourRooms.length > 0 || tourRooms.current.length != updatedTourRooms.length) {
            tourRooms.current = updatedTourRooms
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }

    async function handleSubmit(): Promise<void> {
        // For SHIP properties, only location is required; for others, both country and location are required
        if (property.current.type === 'SHIP') {
            if (property.current.location == '') {
                setAlert(true)
                alertMessage.current = 'Lokacija je obavezna!'
                return
            }
        } else {
            if (property.current.country == '' || property.current.location == '') {
                setAlert(true)
                alertMessage.current = 'Država i lokacija su obavezni!'
                return
            }
        }

        if(property.current.name == '') {
            setAlert(true)
            alertMessage.current = 'Ime je obavezno!'
            return
        }

        if(property.current.description == '') {
            setAlert(true)
            alertMessage.current = 'Opis je obavezan!'
            return
        }

        if(property.current.additional_info == null) {
            setAlert(true)
            alertMessage.current = 'Dodatne informacije su obavezne!'
            return
        }

        if(property.current.map_latitude == null || property.current.map_longitude == null) {
            setAlert(true)
            alertMessage.current = 'Mapa je obavezna!'
            return
        }

        if (images.current.length < 3 || images.current.length > 9) {
            setAlert(true)
            alertMessage.current = 'Broj slika mora biti između 3 i 9!'
            return
        }

        for (const tour of tours.current) {
            const startDate = tour.start_date
            const endDate = tour.end_date
            
            if (!startDate || !dayjs(startDate).isValid()) {
                setAlert(true)
                alertMessage.current = 'Tura od ' + dayjs(tour.start_date).format('DD.MM.YYYY') + ' do ' + dayjs(tour.end_date).format('DD.MM.YYYY') + ' - Datum polaska je neispravan!'
                return
            }

            if (!endDate || !dayjs(endDate).isValid()) {
                setAlert(true)
                alertMessage.current = 'Tura od ' + dayjs(tour.start_date).format('DD.MM.YYYY') + ' do ' + dayjs(tour.end_date).format('DD.MM.YYYY') + ' - Datum povratka je neispravan!'
                return
            }

            if (endDate < startDate) {
                setAlert(true)
                alertMessage.current = 'Tura od ' + dayjs(tour.start_date).format('DD.MM.YYYY') + ' do ' + dayjs(tour.end_date).format('DD.MM.YYYY') + ' - Datum povratka je pre datuma polaska!'
                return
            }

            if (!paramTours.some(t => t.id == tour.id) && startDate < new Date()) {
                setAlert(true)
                alertMessage.current = 'Tura od ' + dayjs(tour.start_date).format('DD.MM.YYYY') + ' do ' + dayjs(tour.end_date).format('DD.MM.YYYY') + ' - Datum polaska je u prošlosti!'
                return
            }

            if(tour.transport_bus == false && tour.transport_plane == false && tour.transport_own == false) {
                setAlert(true)
                alertMessage.current = 'Tura od ' + dayjs(tour.start_date).format('DD.MM.YYYY') + ' do ' + dayjs(tour.end_date).format('DD.MM.YYYY') + ' - Transport je neispravan!'
                return
            }

        }

        for (const room of rooms.current) {
            if (room.name == null || room.name == '') {
                setAlert(true)
                alertMessage.current = 'Ime sobe je obavezno!'
                return
            }

            if(room.size == 0) {
                setAlert(true)
                alertMessage.current = 'Soba: ' + room.name + ' - Veličina sobe mora biti veća od 0!'
                return
            }

            if(room.min_adults == 0) {
                setAlert(true)
                alertMessage.current = 'Soba: ' + room.name + ' - Minimalan broj odraslih je obavezan!'
                return
            }

            if(room.max_adults == 0) {
                setAlert(true)
                alertMessage.current = 'Soba: ' + room.name + ' - Maksimalan broj odraslih je obavezan!'
                return
            }

           if(room.double_beds == 0 && room.single_beds == 0 && room.sofa_beds == 0) {
            setAlert(true)
            alertMessage.current = 'Soba: ' + room.name + ' - Broj kreveta je neispravan!'
            return
           }

            if (room.max_adults > room.capacity) {
                setAlert(true)
                alertMessage.current = 'Soba: ' + room.name + ' - Maksimalan broj odraslih je veći od kapaciteta sobe!'
                return
            }

            if (room.max_children > room.capacity - room.min_adults) {
                setAlert(true)
                alertMessage.current = 'Soba: ' + room.name + ' - Maksimalan broj dece je veći od kapaciteta sobe!'
                return
            }

            if (2 * room.double_beds + room.single_beds + room.sofa_beds != room.capacity) {
                setAlert(true)
                alertMessage.current = 'Soba: ' + room.name + ' - Kapacitet sobe se ne podudara sa kapacitetom kreveta!'
                return
            }
        }

        setPending(true)

        const result = await upsert({
            property: property.current,
            rooms: rooms.current,
            tours: tours.current,
            tourRooms: tourRooms.current,
            prices: prices.current,
            childPrices: childPrices.current
        })

        if (!result.success) {
            setAlert(true)
            alertMessage.current = result.error || 'Unknown error'
            return
        }

        const imageResult = await upsertImages({
            images: images.current,
            property: property.current
        })

        if (!imageResult.success) {
            setAlert(true)
            alertMessage.current = imageResult.error || 'Unknown error'
            return
        }

        router.push('/pages/manage-posts')
    }

    return (
        <div className='py-4 lg:p-10 lg:py-14 flex flex-col gap-8'>
            <div className='text-center space-y-5 max-w-2xl mx-auto'>
                <h1 className='text-4xl font-bold w-fit mx-auto'>
                    Upravljanje Oglasom
                    <Underline className='mt-1' />
                </h1>
                <p className='text-faint text-sm max-w-2xl'>
                    Uređujte informacije o objektu, sobe, aranžmane i cene za Vaš oglas.
                </p>
            </div>
            <form className='space-y-8'>
                <PropertySection property={property} />
                <Images property={property} images={images} />
                <Rooms property={property} rooms={rooms} callback={tourRoomsChangeCallback} />
                <Tours property={property} tours={tours} onOpenPrice={(tourIndex: number) => setCurrentTour(tourIndex)} callback={tourRoomsChangeCallback} />
                <Footer isPending={pending} handleSubmit={handleSubmit} alert={new Variable(alert, setAlert)} alertMessage={alertMessage.current} />
            </form >
            {currentTour != undefined && <Prices
                tour={tours.current[currentTour]}
                rooms={rooms}
                tourRooms={tourRooms}
                prices={prices}
                childPrices={childPrices}
                onClose={() => setCurrentTour(undefined)}
                property={property}
            />}
        </div>
    )
}

function PropertySection({ property }: { 
    property: MutableRefObject<PropertyWithLocationData>
}) {
    const [countries, setCountries] = useState<{ id: string, value: string }[]>([])
    const [locations, setLocations] = useState<{ id: string, value: string, country_id: string }[]>([])
    const [cruiseLocations, setCruiseLocations] = useState<{ id: string, value: string, country_id: string }[]>([])
    
    // Initialize selected values from property
    const [selectedCountry, setSelectedCountry] = useState<string>(property.current.country || '')
    const [selectedLocation, setSelectedLocation] = useState<string>(property.current.location || '')
    const [forceUpdate, setForceUpdate] = useState<number>(0)

    // Fetch all data in parallel using Promise.all
    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [countriesResponse, locationsResponse, cruiseLocationsResponse] = await Promise.all([
                    fetch('/api/countries'),
                    fetch('/api/locations'),
                    fetch('/api/cruises')
                ])

                // Handle countries response
                if (countriesResponse.ok) {
                    const countriesData = await countriesResponse.json()
                    setCountries(countriesData)
                } else {
                    console.error('Failed to fetch countries:', countriesResponse.status, countriesResponse.statusText)
                }

                // Handle locations response
                if (locationsResponse.ok) {
                    const locationsData = await locationsResponse.json()
                    setLocations(locationsData)
                } else {
                    console.error('Failed to fetch locations:', locationsResponse.status, locationsResponse.statusText)
                }

                // Handle cruise locations response
                if (cruiseLocationsResponse.ok) {
                    const cruiseLocationsData = await cruiseLocationsResponse.json()
                    setCruiseLocations(cruiseLocationsData)
                } else {
                    console.error('Failed to fetch cruise locations:', cruiseLocationsResponse.status, cruiseLocationsResponse.statusText)
                }
            } catch (error) {
                console.error('Error fetching data:', error)
            }
        }

        fetchAllData()
    }, [])

    // Initialize selectedLocation for existing SHIP properties after cruise locations are loaded
    useEffect(() => {
        if (property.current.type === 'SHIP' && property.current.location && cruiseLocations.length > 0) {
            // Find the matching cruise location by name
            const matchingLocation = cruiseLocations.find(loc => loc.value === property.current.location)
            if (matchingLocation) {
                setSelectedLocation(matchingLocation.value)
                property.current.location_id = matchingLocation.id
            } else {
                // Clear location if it doesn't exist in cruise locations
                setSelectedLocation('')
                property.current.location = ''
                property.current.location_id = ''
            }
        }
    }, [cruiseLocations, property.current.type, property.current.location])

    // Initialize selectedLocation for existing non-SHIP properties after locations are loaded
    useEffect(() => {
        if (property.current.type !== 'SHIP' && property.current.location && locations.length > 0) {
            // Find the matching location by name
            const matchingLocation = locations.find(loc => loc.value === property.current.location)
            if (matchingLocation) {
                setSelectedLocation(matchingLocation.value)
                property.current.location_id = matchingLocation.id
            } else {
                // Clear location if it doesn't exist in regular locations
                setSelectedLocation('')
                property.current.location = ''
                property.current.location_id = ''
            }
        }
    }, [locations, property.current.type, property.current.location])

    // Initialize selectedCountry for existing non-SHIP properties after countries are loaded
    useEffect(() => {
        if (property.current.type !== 'SHIP' && property.current.country && countries.length > 0) {
            // Find the matching country by name
            const matchingCountry = countries.find(country => country.value === property.current.country)
            if (matchingCountry) {
                setSelectedCountry(matchingCountry.value)
            } else {
                // Clear country if it doesn't exist
                setSelectedCountry('')
                property.current.country = ''
            }
        }
    }, [countries, property.current.type, property.current.country])

    // Add a new useEffect to handle property type changes and clear invalid selections
    useEffect(() => {
        if (property.current.type === 'SHIP') {
            // For SHIP type, clear country and validate location
            setSelectedCountry('')
            property.current.country = ''
            
            // Check if current location is valid for SHIP type
            if (property.current.location && cruiseLocations.length > 0) {
                const isValidCruiseLocation = cruiseLocations.some(loc => loc.value === property.current.location)
                if (!isValidCruiseLocation) {
                    setSelectedLocation('')
                    property.current.location = ''
                    property.current.location_id = ''
                }
            }
        } else {
            // For non-SHIP types, validate location and country
            if (property.current.location && locations.length > 0) {
                const isValidLocation = locations.some(loc => loc.value === property.current.location)
                if (!isValidLocation) {
                    setSelectedLocation('')
                    property.current.location = ''
                    property.current.location_id = ''
                }
            }
            
            if (property.current.country && countries.length > 0) {
                const isValidCountry = countries.find(country => country.value === property.current.country)
                if (!isValidCountry) {
                    setSelectedCountry('')
                    property.current.country = ''
                }
            }
        }
    }, [property.current.type, cruiseLocations, locations, countries, setSelectedCountry, setSelectedLocation])

    const handlePropertyChange = useCallback(<T extends keyof Property>(field: T, value: Property[T]) => {
        // If property type is changing to/from SHIP, validate and clear invalid locations
        if (field === 'type') {
            const isShip = value === 'SHIP'
            const wasShip = property.current.type === 'SHIP'
            
            if (isShip !== wasShip) {
                // Clear country when switching to SHIP
                if (isShip) {
                    setSelectedCountry('')
                    property.current.country = ''
                    
                    // Check if current location is valid for SHIP type
                    if (property.current.location && cruiseLocations.length > 0) {
                        const isValidCruiseLocation = cruiseLocations.some(loc => loc.value === property.current.location)
                        if (!isValidCruiseLocation) {
                            // Clear location if it's not valid for SHIP type
                            setSelectedLocation('')
                            property.current.location = ''
                            property.current.location_id = ''
                        }
                    }
                } else {
                    // Switching from SHIP to non-SHIP type
                    // Check if current location is valid for non-SHIP type
                    if (property.current.location && locations.length > 0) {
                        const isValidLocation = locations.some(loc => loc.value === property.current.location)
                        if (!isValidLocation) {
                            // Clear location if it's not valid for non-SHIP type
                            setSelectedLocation('')
                            property.current.location = ''
                            property.current.location_id = ''
                        }
                    }
                }
            }
        }
        
        property.current = { ...property.current, [field]: value }
        
        // Force re-render of the component to update autocomplete values
        if (field === 'type') {
            setForceUpdate(prev => prev + 1)
        }
        
    }, [cruiseLocations, locations, setSelectedCountry, setSelectedLocation])

    const handleCountryChange = useCallback((countryName: string | null) => {
        if (countryName) {
            setSelectedCountry(countryName)
            property.current.country = countryName
            
            // Clear the location when country changes
            setSelectedLocation('')
            property.current.location = ''
            property.current.location_id = ''
        } else {
            setSelectedCountry('')
            property.current.country = ''
            
            // Clear the location when country is cleared
            setSelectedLocation('')
            property.current.location = ''
            property.current.location_id = ''
        }
    }, [setSelectedCountry, setSelectedLocation])

    const handleLocationChange = useCallback((locationName: string | null) => {
        if (locationName) {
            // Use appropriate locations array based on property type
            const currentLocations = property.current.type === 'SHIP' ? cruiseLocations : locations
            // Find the location object that matches the selected name
            const selectedLocation = currentLocations.find(loc => loc.value === locationName)
            if (selectedLocation) {
                // Update the location_id field with the selected location's ID
                property.current.location_id = selectedLocation.id
                // Update the state variable for UI
                setSelectedLocation(locationName)
                property.current.location = locationName
                
                // For cruise locations, don't update country since they don't have country_id
                if (property.current.type !== 'SHIP' && selectedLocation.country_id) {
                    // Find the corresponding country based on the location's country_id
                    const correspondingCountry = countries.find(country => country.id === selectedLocation.country_id)
                    if (correspondingCountry && correspondingCountry.value !== selectedCountry) {
                        // Only update the country if it's different from the current selection
                        setSelectedCountry(correspondingCountry.value)
                        property.current.country = correspondingCountry.value
                    }
                }
            }
        } else {
            // Clear the location
            property.current.location_id = ''
            setSelectedLocation('')
            property.current.location = ''
            // Don't clear the country when location is cleared - let user keep the country selection
        }
    }, [cruiseLocations, locations, countries, selectedCountry, setSelectedLocation, setSelectedCountry])

    // Check if current property type is SHIP
    const isShipProperty = useMemo(() => property.current.type === 'SHIP', [property.current.type])
    
    // Add a useEffect to update the component when property type changes
    useEffect(() => {
        // This will run whenever the property type changes, ensuring proper re-rendering
    }, [property.current.type])

    // Filter locations based on selected country (only for non-ship properties)
    const filteredLocations = useMemo(() => {
        return isShipProperty 
            ? cruiseLocations // Use all cruise locations for ships
            : (selectedCountry 
                ? locations.filter(location => {
                    const selectedCountryObj = countries.find(country => country.value === selectedCountry)
                    return selectedCountryObj && location.country_id === selectedCountryObj.id
                })
                : locations)
    }, [isShipProperty, cruiseLocations, locations, selectedCountry])

    // Create location options for the Autocomplete
    const locationOptions = useMemo(() => {
        return filteredLocations.map(location => ({ 
            label: location.value, 
            value: location.value 
        }))
    }, [filteredLocations])

    return (
        <Collapsable title='Informacije o Objektu'>
            <div className='grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-10 p-10 pt-8'>
                <div className='space-y-7'>
                    <Field label='Ime Objekta'>
                        <TextField
                            value={String(property.current.name)}
                            onChange={(value: string) => handlePropertyChange('name', value)}
                            className='text-center'
                            paddingY='5'
                        />
                    </Field>
                    {/* Always render Country field but conditionally show it */}
                    <Field label='Država' className={isShipProperty ? 'hidden' : ''}>
                        <Autocomplete
                            key={`country-${property.current.type}-${forceUpdate}`}
                            options={useMemo(() => countries.map(country => ({ label: country.value, value: country.value })), [countries])}
                            value={selectedCountry}
                            onChange={handleCountryChange}
                            centered={true}
                        />
                    </Field>
                    <Field label='Lokacija'>
                        <Autocomplete
                            key={`location-${property.current.type}-${forceUpdate}`}
                            options={locationOptions}
                            value={selectedLocation}
                            onChange={handleLocationChange}
                            centered={true}
                        />
                    </Field>
                    <Field label='Adresa'>
                        <TextField
                            value={String(property.current.address)}
                            onChange={(value: string) => handlePropertyChange('address', value)}
                            className='text-center'
                            paddingY='5'
                        />
                    </Field>
                    <Field label='Max Uzrast Dece'>
                        <TextField
                            value={property.current.max_child_age}
                            type='number'
                            onChange={(value: number) => handlePropertyChange('max_child_age', value)}
                            className='text-center'
                            paddingY='5'
                        />
                    </Field>
                    <Field label='Tip Objekta'>
                        <Select
                            options={propertyTypeOptions.map(option => ({ label: option.label, value: option.key }))}
                            selectedOption={new Variable(String(property.current.type), (value) => handlePropertyChange('type', value as PropertyType))}
                            paddingY='4'
                        />
                    </Field>
                    <Field label='Broj Zvezdica'>
                        <Rating
                            value={property.current.stars}
                            onChange={(value) => { if (value != null) handlePropertyChange('stars', value) }}
                            className='justify-center'
                        />
                    </Field>
                    <Field label='Benefiti Objekta'>
                        <div className='grid grid-cols-2 sm:grid-cols-1 gap-3.5'>
                            {propertyAmenities.map((amenity) => (
                                <AmenityButton
                                    key={amenity.key}
                                    amenity={amenity}
                                    isActive={property.current[amenity.key as keyof Property] == true}
                                    onClick={() => handlePropertyChange(amenity.key as keyof Property, !property.current[amenity.key as keyof Property])}
                                />
                            ))}
                        </div>
                    </Field>
                </div>
                <div className='space-y-8 sm:col-span-2 lg:col-span-3'>
                    <Field label='Opis Objekta'>
                        <Description content={property.current.description as JSONContent} onChange={(content) => handlePropertyChange('description', content)} />
                    </Field>
                    <Field label='Lokacija na Mapi'>
                        <GoogleMap
                            interactive={true}
                            latitude={property.current.map_latitude}
                            longitude={property.current.map_longitude}
                            onPlaceSelect={(lat, lng) => {
                                handlePropertyChange('map_latitude', lat)
                                handlePropertyChange('map_longitude', lng)
                            }}
                            className='space-y-4'
                        />
                    </Field>
                    <Field label='Plan Putovanja'>
                        <Description content={property.current.additional_info as JSONContent} onChange={(content) => handlePropertyChange('additional_info', content)} />
                    </Field>
                </div>
            </div>
        </Collapsable>
    )
}

function Images({ property, images }: { property: MutableRefObject<PropertyWithLocationData>, images: MutableRefObject<Image[]> }) {
    const [imageToDelete, setImageToDelete] = useState<string | undefined>(undefined)
    const [rerender, setRerender] = useState<number>(0)
    const [uploading, setUploading] = useState<boolean>(false)
    const [alert, setAlert] = useState<boolean>(false)
    const alertMessage = useRef<string>('')

    const handleAddImage = () => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/*'
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0]
            if (file) {
                if (file.size > 2 * 1024 * 1024) {
                    setAlert(true)
                    alertMessage.current = 'Slika je prevelika. Molimo da odaberete sliku manju od 2MB.'
                    return
                }

                setUploading(true)

                const reader = new FileReader()
                reader.onload = (e) => {
                    const base64Data = e.target?.result as string

                    const newImage: Image = createEmptyImage(property.current.id, base64Data)

                    images.current.push(newImage)
                    setRerender(rerender + 1)
                    setUploading(false)
                }
                reader.readAsDataURL(file)
            }
        }
        input.click()
    }

    const handleDeleteImage = (id: string) => {
        images.current = images.current.filter(image => image.id != id)
    }

    return (
        <Collapsable title='Slike'>
            <div className='relative grid sm:grid-cols-3 xl:grid-cols-4 gap-6 p-10 pt-9'>
                {images.current.map((image, i) => (
                    <div key={i} className='relative h-36 shadow hover:shadow-hover rounded overflow-hidden transition-shadow duration-200'>
                        <img src={image.image_url} className='object-cover' />
                        <RemoveButton onClick={() => setImageToDelete(image.id)} />
                    </div>
                ))}
                <AddButton onClick={handleAddImage} className='h-36' disabled={uploading} />
                {imageToDelete && <ConfirmationDialog
                    onClose={() => setImageToDelete(undefined)}
                    onConfirm={() => handleDeleteImage(imageToDelete)}
                    title='Brisanje Slike'
                    message='Da li ste sigurni da želite da obrišete ovu sliku?'
                />}
                {alert && <Alert
                    enabled={alert}
                    message={alertMessage.current}
                    onClose={() => setAlert(false)}
                    className='bottom-5'
                />}
            </div>
        </Collapsable>
    )
}

function Rooms({ property, rooms, callback }: { property: MutableRefObject<PropertyWithLocationData>, rooms: MutableRefObject<Room_Type[]>, callback: () => void }) {
    const [roomToDelete, setRoomToDelete] = useState<string | undefined>(undefined)
    const [rerender, setRerender] = useState<number>(0)

    const handleDeleteRoom = (roomId: string) => {
        rooms.current = rooms.current.filter(room => room.id != roomId)
        callback()
    }

    const handleRoomChange = <T extends keyof Room_Type>(roomId: string, field: T, value: Room_Type[T]) => {
        const roomIndex = rooms.current.findIndex(room => room.id == roomId)
        if (field == 'capacity') {
            rooms.current[roomIndex] = { ...rooms.current[roomIndex], [field]: value as number + rooms.current[roomIndex].min_adults }
        } else {
            if (field == 'min_adults') {
                const minAdultsDifference = rooms.current[roomIndex].min_adults - (value as number)
                rooms.current[roomIndex] = { ...rooms.current[roomIndex], capacity: rooms.current[roomIndex].capacity - minAdultsDifference }
            }
            rooms.current[roomIndex] = { ...rooms.current[roomIndex], [field]: value }
        }
    }

    const handleAddRoom = () => {
        const newRoom: Room_Type = createEmptyRoomType(property.current.id)
        rooms.current.push(newRoom)
        setRerender(rerender + 1)
        callback()
    }

    return (
        <Collapsable title='Tipovi Soba'>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 p-10 pt-9'>
                {rooms.current.map((room, i) => (
                    <RoomCard
                        key={i}
                        room={room}
                        onDelete={() => setRoomToDelete(room.id)}
                        onRoomChange={handleRoomChange}
                    />
                ))}
                <AddButton onClick={handleAddRoom} className='min-h-[722px]' />
                {roomToDelete && <ConfirmationDialog
                    onClose={() => setRoomToDelete(undefined)}
                    onConfirm={() => handleDeleteRoom(roomToDelete)}
                    title='Brisanje Sobe'
                    message='Da li ste sigurni da želite da obrišete ovu sobu?'
                />}
            </div>
        </Collapsable>
    )
}

function RoomCard({ room, onDelete, onRoomChange }: {
    room: Room_Type,
    onDelete: () => void,
    onRoomChange: <T extends keyof Room_Type>(roomId: string, field: T, value: Room_Type[T]) => void
}) {
    const textFields = [
        { key: 'size', label: 'Veličina (m²)' },
        { key: 'double_beds', label: 'Br. Bračnih Kreveta' },
        { key: 'single_beds', label: 'Br. Standardnih Kreveta' },
        { key: 'sofa_beds', label: 'Br. Pomoćnih Ležaja' }
    ]

    return (
        <div className='relative border rounded p-10 pt-9 gap-8 hover:shadow-hover transition-shadow duration-200 grid'>
            <SectionTitle title='Soba' />
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-10'>
                <div className='space-y-8'>
                    <Field label='Ime Sobe'>
                        <TextField
                            value={room.name}
                            onChange={(value: string) => onRoomChange(room.id, 'name', value)}
                            className='text-center'
                            paddingY='5'
                        />
                    </Field>

                    {textFields.map((item) => (
                        <Field key={item.key} label={item.label}>
                            <TextField
                                type='number'
                                value={Number(room[item.key as keyof Room_Type])}
                                onChange={(value: number) => onRoomChange(room.id, item.key as keyof Room_Type, value)}
                                className='text-center'
                                paddingY='5'
                            />
                        </Field>
                    ))}
                </div>

                <div className='space-y-8'>
                    <Field label='Kapacitet' tooltip='Kapacitet sobe je zbir minimalnog broja odraslih osoba i maksimalnog broja dodatnih osoba koje mogu da rezervišu ovu sobu.'>
                        <div className='flex items-center gap-4'>
                            <TextField
                                value={room.min_adults}
                                type='number'
                                onChange={(value: number) => onRoomChange(room.id, 'min_adults', value)}
                                className='text-center'
                                paddingY='5'
                            />
                            <span className='text-3xl font-medium'>+</span>
                            <TextField
                                value={room.capacity - room.min_adults}
                                type='number'
                                onChange={(value: number) => onRoomChange(room.id, 'capacity', value)}
                                className='text-center'
                                paddingY='5'
                            />
                        </div>
                    </Field>
                    <Field label='Max Br. Odraslih'>
                        <TextField
                            value={room.max_adults}
                            type='number'
                            onChange={(value: number) => onRoomChange(room.id, 'max_adults', value)}
                            className='text-center'
                            paddingY='5'
                        />
                    </Field>
                    <Field label='Max Br. Dece'>
                        <TextField
                            value={room.max_children}
                            type='number'
                            onChange={(value: number) => onRoomChange(room.id, 'max_children', value)}
                            className='text-center'
                            paddingY='5'
                        />
                    </Field>
                    <Field label='Beba Na Bračnom Krevetu' tooltip='Jedna beba 0-2 godine se ne računa u kapacitetu sobe i kalkulaciji cene.'>
                        <Checkbox
                            id={room.id + 'additional_baby'}
                            option={new CheckboxOption(
                                new Variable(room.additional_baby, (value) => onRoomChange(room.id, 'additional_baby', value)),
                                'Gratis Beba',
                                <ChildFriendlyIcon fontSize='small' />
                            )}
                        />
                    </Field>
                </div >
            </div >
            <Field label='Benefiti Sobe'>
                <div className='grid sm:grid-cols-2 gap-x-10 gap-y-3.5'>
                    {roomAmenities.map((amenity) => (
                        <AmenityButton
                            key={amenity.key}
                            amenity={amenity}
                            isActive={room[amenity.key as keyof Room_Type] == true}
                            onClick={() => onRoomChange(room.id, amenity.key as keyof Room_Type, !room[amenity.key as keyof Room_Type])}
                        />
                    ))}
                </div>
            </Field>
            <RemoveButton onClick={onDelete} />
        </div >
    )
}

function Tours({ property, tours, onOpenPrice, callback }: { property: MutableRefObject<PropertyWithLocationData>, tours: MutableRefObject<Tour[]>, onOpenPrice: (tourIndex: number) => void, callback: () => void }) {
    const [tourToDelete, setTourToDelete] = useState<string | undefined>(undefined)
    const [rerender, setRerender] = useState<number>(0)

    const handleTourChange = <T extends keyof Tour>(index: number, field: T, value: Tour[T]) => {
        console.log(value)
        if (field == 'additional_costs' && JSON.stringify(value) === JSON.stringify(createEmptyDescription())) {
            console.log('true')
            tours.current[index] = { ...tours.current[index], [field]: null }
        } else {
            tours.current = tours.current.map((tour, i) =>
                i == index ? { ...tour, [field]: value } : tour
            )
        }
    }

    const handleAddTour = () => {
        const newTour: Tour = createEmptyTour(property.current.id)
        tours.current.push(newTour)
        setRerender(rerender + 1)
        callback()
    }

    const handleDeleteTour = (tourId: string) => {
        tours.current = tours.current.filter(t => t.id != tourId)
        callback()
    }

    return (
        <Collapsable title='Aranžmani'>
            <div className='grid gap-8 p-10 pt-9'>
                {tours.current.map((tour, i) => (
                    <TourCard
                        key={i}
                        index={i}
                        tour={tour}
                        onDelete={() => setTourToDelete(tour.id)}
                        onTourChange={handleTourChange}
                        onOpenPrice={onOpenPrice}
                    />
                ))}
                <AddButton onClick={handleAddTour} className='min-h-[720px]' />
                {tourToDelete && <ConfirmationDialog
                    onClose={() => setTourToDelete(undefined)}
                    onConfirm={() => handleDeleteTour(tourToDelete)}
                    title='Brisanje Ture'
                    message='Da li ste sigurni da želite da obrišete ovu turu?'
                />}
            </div>
        </Collapsable>
    )
}

function TourCard({ index, tour, onDelete, onTourChange, onOpenPrice }: {
    index: number,
    tour: Tour,
    onDelete: () => void,
    onTourChange: <T extends keyof Tour>(index: number, field: T, value: Tour[T]) => void,
    onOpenPrice: (tourIndex: number) => void
}) {
    const selectFields = [
        { key: 'meal_plan', label: 'Plan Hranjenja', options: mealOptions },
        { key: 'offer', label: 'Ponuda', options: offerOptions },
    ]

    return (
        <div className='relative border rounded p-10 pt-9 hover:shadow-hover transition-shadow duration-300 grid gap-8'>
            <SectionTitle title='Tura' />
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10'>
                <div className='space-y-8'>
                    <Field label='Datum Polaska'>
                        <div className='rounded shadow hover:shadow-hover transition-all duration-300 xl:pr-3 xl:pl-10'>
                            <DatePicker
                                date={new Variable<Dayjs | null>(dayjs(tour.start_date), (value) => onTourChange(index, 'start_date', value?.toDate() || new Date()))}
                                centered={true}
                                paddingY='5'
                            />
                        </div>
                    </Field>

                    <Field label='Datum Povratka'>
                        <div className='rounded shadow hover:shadow-hover transition-all duration-300 xl:pr-3 xl:pl-10'>
                            <DatePicker
                                date={new Variable<Dayjs | null>(dayjs(tour.end_date), (value) => onTourChange(index, 'end_date', value?.toDate() || new Date()))}
                                centered={true}
                                paddingY='5'
                            />
                        </div>
                    </Field>

                    {selectFields.map((item) => (
                        <Field key={item.key} label={item.label}>
                            <Select
                                options={item.options.map(option => ({ label: option.label, value: option.key }))}
                                selectedOption={new Variable(String(tour[item.key as keyof Tour]), (value) => onTourChange(index, item.key as keyof Tour, value))}
                            />
                        </Field>
                    ))}

                    {(tour.offer == 'FIRST_MINUTE' || tour.offer == 'LAST_MINUTE') && (
                        <Field label='Popust (%)'>
                            <TextField
                                value={tour.discount ? tour.discount * 100 : 0}
                                type='number'
                                onChange={(value: number) => onTourChange(index, 'discount', value / 100)}
                                className='py-3.5 text-center'
                            />
                        </Field>
                    )}

                    <Field label='Prevoz'>
                        {tourTransportOptions.map((option) => (
                            <Checkbox
                                key={option.key}
                                id={index + option.key}
                                option={new CheckboxOption(new Variable(tour[option.key as keyof Tour] as boolean, (value) => onTourChange(index, option.key as keyof Tour, value)), option.label, <option.icon />)
                                }
                            />
                        ))}
                    </Field>
                    <Button onClick={() => onOpenPrice(index)}>
                        <span>Raspoloživost i Cene</span>
                        <LibraryBooksIcon fontSize='small' className='ml-1 pb-0.5' />
                    </Button>
                </div>
                <Field label='Dodatni troškovi' className='lg:col-span-2'>
                    <Description
                        content={tour.additional_costs as JSONContent}
                        onChange={(content) => onTourChange(index, 'additional_costs', content)}
                    />
                </Field>
            </div>
            <RemoveButton onClick={onDelete} />
        </div>
    )
}

function Prices({ tour, rooms, tourRooms, prices, childPrices, onClose, property }: {
    tour: Tour,
    rooms: MutableRefObject<Room_Type[]>,
    tourRooms: MutableRefObject<Tour_Room[]>,
    prices: MutableRefObject<Price[]>,
    childPrices: MutableRefObject<Child_Price[]>,
    onClose: () => void,
    property: MutableRefObject<PropertyWithLocationData>
}) {
    // Remove pricesCopy and childPricesCopy
    // Use only prices.current and childPrices.current
    const isFixedPrice = useRef<boolean[]>(prices.current.map(price => price.fixed_room_price != null))
    const hasSofaAdultPrice = useRef<boolean[]>(prices.current.map(price => price.sofa_adult_price != null))
    const hasSingleAdultPrice = useRef<boolean[]>(prices.current.map(price => price.single_adult_price != null))

    // Add refs to store original values for cancel
    const originalPrices = useRef<Price[]>([])
    const originalChildPrices = useRef<Child_Price[]>([])

    // When modal opens, store deep copies of the originals
    useEffect(() => {
        originalPrices.current = structuredClone(prices.current)
        originalChildPrices.current = structuredClone(childPrices.current)
        // eslint-disable-next-line
    }, [])

    // Initialize or update prices when tourRooms change
    const updatedPrices: Price[] = []
    const updatedIsFixed: boolean[] = []
    const updatedHasSofaAdult: boolean[] = []
    const updatedHasSingleAdult: boolean[] = []

    const availableTransport: Transport[] = transportOptions.map(option => option.key as Transport)
    // Keep existing prices for valid tour rooms and add new ones if needed
    tourRooms.current.forEach(tourRoom => {
        availableTransport.forEach(transport => {
            const existingPriceIndex = prices.current.findIndex(
                price => price.tour_room_id == tourRoom.id && price.transport_type == transport
            )

            if (existingPriceIndex != -1) {
                // Keep existing price
                updatedPrices.push(prices.current[existingPriceIndex])
                updatedIsFixed.push(isFixedPrice.current[existingPriceIndex])
                updatedHasSofaAdult.push(hasSofaAdultPrice.current[existingPriceIndex])
                updatedHasSingleAdult.push(hasSingleAdultPrice.current[existingPriceIndex])
            } else {
                // Create new price
                const newPrice: Price = createEmptyPrice(tourRoom.id, transport)
                updatedPrices.push(newPrice)
                updatedIsFixed.push(false)
                updatedHasSofaAdult.push(false)
                updatedHasSingleAdult.push(false)
            }
        })
    })
    prices.current = updatedPrices
    isFixedPrice.current = updatedIsFixed
    hasSofaAdultPrice.current = updatedHasSofaAdult
    hasSingleAdultPrice.current = updatedHasSingleAdult

    const tabs = [
        'Cene',
        'Preostale Sobe',
        'Testiranje'
    ]
    const [selectedTab, setSelectedTab] = useState<string>(tabs[0])
    const [alert, setAlert] = useState<boolean>(false)

    const handleSubmit = () => {
        for (const tourRoom of tourRooms.current) {
            const childPricesForRoom = childPrices.current.filter(cp => cp.tour_room_id == tourRoom.id)
            if (childPricesForRoom.length == 0) {
                continue
            }
            if (!childPricesForRoom.some(cp => cp.age_to == property.current.max_child_age)) {
                setAlert(true)
                return
            }
        }

        prices.current.forEach((price, i) => {
            if (!isFixedPrice.current[i]) {
                price.fixed_room_price = null
            }
            if (!hasSofaAdultPrice.current[i]) {
                price.sofa_adult_price = null
            }
            if (!hasSingleAdultPrice.current[i]) {
                price.single_adult_price = null
            }
        })

        // No need to set prices.current or childPrices.current, they are already up to date
        onClose()
    }

    const handleCancel = () => {
        prices.current = structuredClone(originalPrices.current)
        childPrices.current = structuredClone(originalChildPrices.current)
        onClose()
    }

    return (
        <div className='fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50'>
            <div className='relative px-4'>
                <div className='w-fit bg-faint-gradient overflow-none rounded-t p-3'>
                    <div className='flex gap-3'>
                        {tabs.map((tab, i) => (
                            <Tab
                                key={i}
                                label={tab}
                                selected={selectedTab == tab}
                                onClick={() => setSelectedTab(tab)}
                            />
                        ))}
                    </div>
                </div>
                <div className='bg-white shadow rounded rounded-t-none sm:rounded-tr max-w-7xl max-h-[80vh] overflow-auto p-10 grid gap-8'>
                    <div className='overflow-y-auto'>
                        {selectedTab == 'Cene' && (
                            <PriceTable
                                tour={tour}
                                prices={prices}
                                rooms={rooms}
                                tourRooms={tourRooms}
                                childPrices={childPrices}
                                property={property}
                                isFixedPrice={isFixedPrice}
                                hasSofaAdultPrice={hasSofaAdultPrice}
                                hasSingleAdultPrice={hasSingleAdultPrice}
                            />
                        )}
                        {selectedTab == 'Preostale Sobe' && (
                            <AvailableRooms
                                tour={tour}
                                rooms={rooms.current}
                                tourRooms={tourRooms}
                            />
                        )}
                        {selectedTab == 'Testiranje' && (
                            <PriceTest
                                rooms={rooms.current}
                                prices={prices.current}
                                childPrices={childPrices.current}
                                tour={tour}
                                tourRooms={tourRooms.current}
                                property={property.current}
                            />
                        )}
                    </div>

                    <div className='flex justify-between'>
                        <DeclineButton onClick={handleCancel} >
                            Poništi
                        </DeclineButton>
                        <ApproveButton onClick={handleSubmit} >
                            Potvrdi
                        </ApproveButton>
                    </div>
                    <Alert
                        enabled={alert}
                        message={'Ukoliko postoje cene za decu, moraju pokriti ceo uzrast od 0 do ' + property.current.max_child_age + '!'}
                        onClose={() => setAlert(false)}
                        className='bottom-5'
                    />
                </div>
            </div>
        </div>
    )
}

function AvailableRooms({ tour, rooms, tourRooms }: {
    tour: Tour,
    rooms: Room_Type[],
    tourRooms: MutableRefObject<Tour_Room[]>
}) {
    const handleTourRoomChange = <T extends keyof Tour_Room>(index: number, field: T, value: Tour_Room[T]) => {
        tourRooms.current = tourRooms.current.map((tourRoom, i) =>
            i == index ? { ...tourRoom, [field]: value } : tourRoom
        )
    }

    return (
        <>
            {/* Desktop Table View */}
            <div className='w-fit mx-auto border rounded overflow-hidden animate-fadeIn hidden sm:block'>
                <table>
                    <thead className='bg-secondary shadow'>
                        <tr>
                            {rooms.map((room, i) => {
                                return (
                                    <th key={i} className='py-4 text-xs font-medium text-faint tracking-wide'>
                                        {room.name.toUpperCase()}
                                    </th>
                                )
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        <tr className='divide-x'>
                            {rooms.map((room, i) => {
                                const tourRoomIndex = tourRooms.current.findIndex(tourRoom => tourRoom.room_id == room.id && tourRoom.tour_id == tour.id)
                                return (
                                    <td key={i}>
                                        <TextField
                                            value={tourRooms.current[tourRoomIndex].num_rooms}
                                            type='number'
                                            onChange={(value: number) => handleTourRoomChange(tourRoomIndex, 'num_rooms', value)}
                                            className='border-none shadow-none hover:shadow-none text-center py-5'
                                        />
                                    </td>
                                )
                            })}
                        </tr>
                    </tbody>
                </table>
            </div>
            {/* Mobile Card View */}
            <div className='sm:hidden space-y-5'>
                {rooms.map((room, i) => {
                    const tourRoomIndex = tourRooms.current.findIndex(tourRoom => tourRoom.room_id == room.id && tourRoom.tour_id == tour.id)
                    return (
                        <div key={i} className='flex flex-col items-center pb-1'>
                            <div className='text-base font-semibold mb-3'>{room.name.toUpperCase()}</div>
                            <TextField
                                value={tourRooms.current[tourRoomIndex].num_rooms}
                                type='number'
                                onChange={(value: number) => handleTourRoomChange(tourRoomIndex, 'num_rooms', value)}
                                className='text-center w-24'
                            />
                        </div>
                    )
                })}
            </div>
        </>
    )
}

function PriceTest({ rooms, prices, childPrices, tour, tourRooms, property }: {
    rooms: Room_Type[],
    prices: Price[],
    childPrices: Child_Price[],
    tour: Tour,
    tourRooms: Tour_Room[],
    property: Property
}) {
    const selectedRoomIdRef = useRef<string>(rooms[0]?.id || '')
    
    const [numAdults, setNumAdults] = useState<number>(rooms[0]?.min_adults ?? 1)
    const [numChildren, setNumChildren] = useState<number>(0)
    const [childrenAges, setChildrenAges] = useState<number[]>([])
    const [price, setPrice] = useState<number>(0)
    const [alert, setAlert] = useState<boolean>(false)
    const [alertMessage, setAlertMessage] = useState<string>('')

    // Transport dropdown logic
    const availableTransport = transportOptions.filter(opt => {
        if (opt.key === 'OWN') return tour.transport_own
        if (opt.key === 'BUS') return tour.transport_bus
        if (opt.key === 'PLANE') return tour.transport_plane
        return false
    })
    const selectedTransportRef = useRef<string>(availableTransport[0]?.key || 'OWN')

    // Ages options for children
    const ages = Array.from({ length: property.max_child_age + 1 }, (_, index) => ({ label: index.toString(), value: index }))
    
    // Ages options for restricted child (0-2 only)
    const restrictedAges = Array.from({ length: 3 }, (_, index) => ({ label: index.toString(), value: index }))

    // Helper function to handle room selection and reset children
    const handleRoomSelection = (value: string) => {
        selectedRoomIdRef.current = value
        setNumChildren(0)
        setChildrenAges([])
        const room = rooms.find(r => r.id === value)
        if (room) {
            setNumAdults(room.min_adults ?? 1)
        }
    }

    // Helper function to handle transport selection
    const handleTransportSelection = (value: string) => {
        selectedTransportRef.current = value
    }

    // Helper function to determine if a specific child should be restricted to 0-2 ages
    const shouldRestrictChild = (childIndex: number): boolean => {
        const room = rooms.find(r => r.id === selectedRoomIdRef.current)
        if (!room) return false
        
        const hasAdditionalBaby = room.additional_baby === true
        if (!hasAdditionalBaby) return false
        
        const childrenAged0To2 = childrenAges.filter(age => age >= 0 && age <= 2).length
        const totalPeople = numAdults + numChildren
        

        
        // If we're over capacity and have no 0-2 children, the last child must be 0-2
        if (totalPeople > room.capacity && childrenAged0To2 === 0) {
            return childIndex === childrenAges.length - 1
        }
        
        // If we have exactly one 0-2 child and we're over capacity, that child must stay 0-2
        // But if we're at capacity, we should allow the 0-2 child to be changed
        if (childrenAged0To2 === 1 && totalPeople > room.capacity) {
            return childrenAges[childIndex] >= 0 && childrenAges[childIndex] <= 2
        }
        
        return false
    }

    const changeNumAdults = (value: number): void => {
        const room = rooms.find(r => r.id === selectedRoomIdRef.current)
        if (!room) return
        const min = room.min_adults ?? 1
        const max = room.max_adults ?? 5
        // Check if the new value would exceed room capacity when combined with current children
        const totalPeople = value + numChildren
        if (value >= min && value <= max && totalPeople <= room.capacity) {
            setNumAdults(value)
        }
    }

    const changeNumChildren = (value: number): void => {
        const room = rooms.find(r => r.id === selectedRoomIdRef.current)
        if (!room) return
        
        // Check if room has additional_baby enabled
        const hasAdditionalBaby = room.additional_baby === true
        
        // Count children aged 0-2
        const childrenAged0To2 = childrenAges.filter(age => age >= 0 && age <= 2).length
        
        // Calculate effective max_children considering additional_baby
        // If additional_baby is true, allow one more child than max_children if that child is 0-2
        let effectiveMaxChildren = room.max_children ?? 4
        if (hasAdditionalBaby && childrenAged0To2 > 0) {
            // If additional_baby is true and we have children 0-2, ignore one in max_children check
            effectiveMaxChildren = (room.max_children ?? 4) + 1
        } else if (hasAdditionalBaby && (numAdults + numChildren) === room.capacity && childrenAged0To2 === 0) {
            // If additional_baby is true, we're at capacity, and no 0-2 children exist,
            // allow one more child (the additional baby)
            effectiveMaxChildren = (room.max_children ?? 4) + 1
        }
        
        // Calculate effective capacity considering additional_baby
        let effectiveCapacity = room.capacity
        if (hasAdditionalBaby && childrenAged0To2 > 0) {
            // If additional_baby is true and we have children 0-2, ignore one in capacity check
            effectiveCapacity = room.capacity + 1
        }
        
        // Check if the new value would exceed room capacity when combined with current adults
        const totalPeople = numAdults + value
        
        // Special case: if we can add a restricted child, allow it even if it exceeds effective capacity
        // When adding a child, the new child will have age 0, so we need to consider that
        const newChildrenAged0To2 = childrenAged0To2 + (value > numChildren ? 1 : 0)
        const canAddRestricted = hasAdditionalBaby && (numAdults + value) === room.capacity && newChildrenAged0To2 === 1
        
        // Additional check: if we're adding a child and there are no 0-2 children currently,
        // and we have additional_baby enabled, then the new child will be the additional baby
        // This should allow us to exceed the normal max_children limit
        const willBeAdditionalBaby = hasAdditionalBaby && (value > numChildren) && (childrenAged0To2 === 0) && ((numAdults + value) === room.capacity + 1)
        
        if (value >= 0 && (value <= effectiveMaxChildren || willBeAdditionalBaby) && (totalPeople <= effectiveCapacity || canAddRestricted || willBeAdditionalBaby)) {
            setNumChildren(value)
            if (value > childrenAges.length) {
                // Add new children with age 0
                const newChildren = Array(value - childrenAges.length).fill(0)
                setChildrenAges([...childrenAges, ...newChildren])
            } else if (value < childrenAges.length) {
                setChildrenAges(childrenAges.slice(0, value))
            }
        }
    }

    const changeChildAge = (age: number, index: number): void => {
        const newAges = [...childrenAges]
        

        
        // Check if this change would violate the additional_baby rule
        const room = rooms.find(r => r.id === selectedRoomIdRef.current)
        if (!room) return
        
        const hasAdditionalBaby = room.additional_baby === true
        if (hasAdditionalBaby) {
            // Create a temporary array with the proposed change
            const tempAges = [...newAges]
            tempAges[index] = age
            
            const childrenAged0To2 = tempAges.filter(age => age >= 0 && age <= 2).length
            const totalPeople = numAdults + numChildren
            
            // If we're over capacity and this change would remove the only 0-2 child, prevent it
            if (totalPeople > room.capacity && childrenAged0To2 === 0) {
                return // Don't allow the change
            }
            
            // If this child is currently 0-2 and would become >2, check if it's the only 0-2 child
            if (newAges[index] >= 0 && newAges[index] <= 2 && age > 2) {
                const current0To2Count = newAges.filter(age => age >= 0 && age <= 2).length
                if (current0To2Count === 1 && totalPeople > room.capacity) {
                    return // Don't allow the change - this would violate the additional_baby rule
                }
            }
        }
        
        newAges[index] = age
        setChildrenAges(newAges)
    }

    // Helper function to calculate effective capacity considering additional_baby
    const getEffectiveCapacity = (): number => {
        const room = rooms.find(r => r.id === selectedRoomIdRef.current)
        if (!room) return 0
        
        const hasAdditionalBaby = room.additional_baby === true
        const childrenAged0To2 = childrenAges.filter(age => age >= 0 && age <= 2).length
        
        let effectiveCapacity = room.capacity
        if (hasAdditionalBaby && childrenAged0To2 > 0) {
            // If additional_baby is true and we have children 0-2, ignore one in capacity check
            effectiveCapacity = room.capacity + 1
        }
        
        return effectiveCapacity
    }

    // Helper function to check if we can add one more child with restricted ages (0-2)
    const canAddRestrictedChild = (): boolean => {
        const room = rooms.find(r => r.id === selectedRoomIdRef.current)
        if (!room) return false
        
        const hasAdditionalBaby = room.additional_baby === true
        const childrenAged0To2 = childrenAges.filter(age => age >= 0 && age <= 2).length
        const totalPeople = numAdults + numChildren
        
        // Can add restricted child if:
        // 1. Capacity is met (totalPeople equals room.capacity)
        // 2. additional_baby is true
        // 3. No child aged 0-2 has been selected yet
        return totalPeople === room.capacity && hasAdditionalBaby && childrenAged0To2 === 0
    }

    // Helper function to calculate room price
    const calculateRoomPrice = ({
        room,
        price,
        childPrices,
        numAdults,
        childrenAges
    }: {
        room: Room_Type,
        price: Price,
        childPrices: Child_Price[],
        numAdults: number,
        childrenAges: number[]
    }): number => {
        // 1. Fixed price
        if (price.fixed_room_price != null && price.fixed_room_price > 0) {
            return price.fixed_room_price
        }
        // 2. Single adult price
        if (
            price.single_adult_price != null && price.single_adult_price > 0 &&
            numAdults === 1 && childrenAges.length === 0
        ) {
            return price.single_adult_price
        }
        // 3. Calculate regular beds (double beds * 2 + single beds)
        const regularBeds = (room.double_beds || 0) * 2 + (room.single_beds || 0)
        let adultPrice = 0
        if (
            price.sofa_adult_price != null && price.sofa_adult_price > 0 &&
            numAdults > regularBeds
        ) {
            // Some adults on sofa beds
            const sofaAdults = numAdults - regularBeds
            adultPrice =
                (price.base_price || 0) * regularBeds +
                price.sofa_adult_price * sofaAdults
        } else {
            adultPrice = (price.base_price || 0) * numAdults
        }
        // 4. Child price sum with free baby logic
        let childPrice = 0
        let freeBabyUsed = false
        
        // Sort children ages to process youngest first (for free baby logic)
        const sortedChildrenAges = [...childrenAges].sort((a, b) => a - b)
        
        for (const age of sortedChildrenAges) {
            // Check if this child should be free (first child 0-2 years when first_child_free is true)
            const shouldBeFree = room.additional_baby === true && 
                               age <= 2 && 
                               age >= 0 && 
                               !freeBabyUsed
            
            if (shouldBeFree) {
                freeBabyUsed = true
                continue // Skip this child for price calculation
            }
            
            // Find the matching child price range
            const match = childPrices.find(
                (cp) =>
                    cp.age_from <= age &&
                    cp.age_to >= age &&
                    cp.tour_room_id === price.tour_room_id &&
                    cp.transport_type === price.transport_type
            )
            if (match) {
                childPrice += match.price
            }
        }
        return adultPrice + childPrice
    }

    const handleTestPrice = () => {
        const room = rooms.find(r => r.id === selectedRoomIdRef.current)
        if (!room) {
            setAlertMessage('Nije pronađena soba za izabrani ID!')
            setAlert(true)
            return setPrice(0)
        }
        // Find the tour_room for this tour and room
        const tourRoom = tourRooms.find(tr => tr.room_id === selectedRoomIdRef.current && tr.tour_id === tour.id)
        if (!tourRoom) {
            setAlertMessage('Nije pronađena tura za izabranu sobu!')
            setAlert(true)
            return setPrice(0)
        }
        // Find the price for this tour_room and selected transport
        const priceObj = prices.find(p => p.tour_room_id === tourRoom.id && p.transport_type === selectedTransportRef.current)
        if (!priceObj) {
            setAlertMessage('Nije pronađena cena za izabranu sobu i prevoz!')
            setAlert(true)
            return setPrice(0)
        }
        // Get all child prices for this tour_room and transport
        const childPricesForRoom = childPrices.filter(cp => cp.tour_room_id === tourRoom.id && cp.transport_type === selectedTransportRef.current)
        const calculated = calculateRoomPrice({
            room,
            price: priceObj,
            childPrices: childPricesForRoom,
            numAdults,
            childrenAges
        })
        setPrice(calculated)
    }

    // Make 'room' available for JSX
    const room = rooms.find(r => r.id === selectedRoomIdRef.current)

    return (
        <div className='flex flex-col gap-8 p-10 pt-9 border rounded animate-fadeIn'>
            <div className='flex flex-col sm:flex-row gap-8 justify-center'>
                <Field label='Izaberite sobu:' className='sm:w-64'>
                    {rooms.length > 0 && (
                        <Select
                            options={rooms.map(room => ({ label: room.name, value: room.id }))}
                            selectedOption={new Variable(selectedRoomIdRef.current, handleRoomSelection)}
                            ariaLabel='Izaberite sobu'
                            paddingY='4'
                        />
                    )}
                </Field>
                {availableTransport.length > 0 && (
                    <Field label='Izaberite prevoz:' className='sm:w-64'>
                        <Select
                            options={availableTransport.map(opt => ({ label: opt.label, value: opt.key }))}
                            selectedOption={new Variable(selectedTransportRef.current, handleTransportSelection)}
                            ariaLabel='Izaberite prevoz'
                            paddingY='4'
                        />
                    </Field>
                )}
            </div>
            <div className='flex flex-col sm:flex-row gap-8 justify-center'>
                <Field label='Odrasli:'>
                    <div className='flex items-center justify-center gap-2'>
                        <button
                            type='button'
                            className={`rounded-full p-1.5 ${numAdults > (room?.min_adults ?? 1) ? 'text-primary hover:bg-secondary' : 'text-gray-400'}`}
                            onClick={() => changeNumAdults(numAdults - 1)}
                            disabled={numAdults <= (room?.min_adults ?? 1)}
                        >
                            <RemoveIcon fontSize='small' />
                        </button>
                        <div className='w-8 text-center text-lg'>
                            {numAdults}
                        </div>
                        <button
                            type='button'
                            className={`rounded-full p-1.5 ${(numAdults + numChildren) < (room?.capacity ?? 5) ? 'text-primary hover:bg-secondary' : 'text-gray-400'}`}
                            onClick={() => changeNumAdults(numAdults + 1)}
                            disabled={(numAdults + numChildren) >= (room?.capacity ?? 5)}
                        >
                            <AddIcon fontSize='small' />
                        </button>
                    </div>
                </Field>
                {room && room.max_children > 0 && (
                    <>
                        <Field label='Deca:'>
                            <div className='flex items-center justify-center gap-2'>
                                <button
                                    type='button'
                                    className={`rounded-full p-1.5 ${numChildren > 0 ? 'text-primary hover:bg-secondary' : 'text-gray-400'}`}
                                    onClick={() => changeNumChildren(numChildren - 1)}
                                    disabled={numChildren <= 0}
                                >
                                    <RemoveIcon fontSize='small' />
                                </button>
                                <div className='w-8 text-center text-lg'>
                                    {numChildren}
                                </div>
                                <button
                                    type='button'
                                    className={`rounded-full p-1.5 ${(numAdults + numChildren) < getEffectiveCapacity() || canAddRestrictedChild() ? 'text-primary hover:bg-secondary' : 'text-gray-400'}`}
                                    onClick={() => changeNumChildren(numChildren + 1)}
                                    disabled={(numAdults + numChildren) >= getEffectiveCapacity() && !canAddRestrictedChild()}
                                >
                                    <AddIcon fontSize='small' />
                                </button>
                            </div>
                        </Field>
                    </>
                )}
            </div>
            <div className='flex flex-col sm:flex-row gap-8 justify-center'>
                {numChildren > 0 && childrenAges.map((childAge, index) => (
                    <Field label={`Dete ${index + 1}:`} key={index} className='w-28 mx-auto sm:mx-0'>
                        <Select
                            options={shouldRestrictChild(index) ? restrictedAges : ages}
                            selectedOption={new Variable(childAge, (value: number) => changeChildAge(value, index))}
                            selectedIcon={<div className='ml-1'>god.</div>}
                            paddingX='3'
                            paddingY='3'
                            ariaLabel={`Izaberite starost deteta ${index + 1}`}
                        />
                    </Field>
                ))}

            </div>
            <div className='w-fit mx-auto'>
                <Button onClick={handleTestPrice}>
                    Testiraj Cenu
                </Button>
            </div>
            <div className='flex flex-col items-center gap-3'>
                <div className='text-lg font-medium'>
                    Ukupna cena:
                </div>
                <div className='flex items-center gap-1 px-6 py-4 rounded border shadow-sm'>
                    <span className='text-3xl font-semibold text-primary tracking-wide'>
                        {price}
                    </span>
                    <EuroIcon className='text-gray-600'/>
                </div>
            </div>
            <Alert enabled={alert} message={alertMessage} onClose={() => setAlert(false)} />
        </div >
    )
}


function PriceTable({ tour, prices, rooms, tourRooms, childPrices, property, isFixedPrice, hasSofaAdultPrice, hasSingleAdultPrice }: {
    tour: Tour,
    prices: MutableRefObject<Price[]>,
    rooms: MutableRefObject<Room_Type[]>,
    tourRooms: MutableRefObject<Tour_Room[]>,
    childPrices: MutableRefObject<Child_Price[]>,
    property: MutableRefObject<PropertyWithLocationData>,
    isFixedPrice: MutableRefObject<boolean[]>,
    hasSofaAdultPrice: MutableRefObject<boolean[]>,
    hasSingleAdultPrice: MutableRefObject<boolean[]>
}) {
    const availableTransport: string[] = []
    if (tour.transport_own) availableTransport.push('OWN')
    if (tour.transport_bus) availableTransport.push('BUS')
    if (tour.transport_plane) availableTransport.push('PLANE')

    const [rerender, setRerender] = useState<number>(0)
    const [transportFilter, setTransportFilter] = useState<string>(availableTransport[0])

    // Use prices.current directly
    const filteredPrices: Price[] = prices.current.filter(price => {
        const tourRoom = tourRooms.current.find(tr => tr.id == price.tour_room_id)
        return tourRoom?.tour_id == tour.id && price.transport_type == transportFilter
    })

    const handlePriceChange = <T extends keyof Price>(id: string, field: T, value: Price[T]) => {
        prices.current = prices.current.map((price) =>
            price.id == id ? { ...price, [field]: value } : price
        )
        setRerender(rerender + 1)
    }

    return (
        <div className='space-y-8'>
            <div className='flex flex-wrap justify-center gap-4 mt-1 px-1.5'>
                {availableTransport.map((transport, i) => {
                    const transportOption = transportOptions.find(t => t.key == transport)
                    return (
                        <FilterButton
                            key={i}
                            label={transportOption!.label}
                            icon={React.createElement(transportOption!.icon)}
                            selected={transportFilter == transport}
                            onClick={() => setTransportFilter(transport)}
                            paddingX='5'
                        />
                    )
                })}
            </div>
            {/* Desktop Table View */}
            <div key={`desktop-${transportFilter}`} className='hidden xl:block w-full rounded border animate-fadeIn'>
                <table>
                    <thead className='bg-secondary shadow rounded-t'>
                        <tr>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide rounded-tl'>SOBA</th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide'>FIKSNA CENA</th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide'>VREDNOST</th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide min-w-24'>CENA PO OSOBI</th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide'>
                                CENA ZA POMOĆNI LEŽAJ
                                <span className='relative pl-2'>
                                    <TooltipLabel label='Da li postoji posebna cena za odraslu osobu na pomoćnom ležaju.' />
                                </span>
                            </th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide'>VREDNOST</th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide'>
                                CENA ZA JEDNU OSOBU
                                <span className='relative pl-2'>
                                    <TooltipLabel label='Da li je soba dostupna jednoj osobi uz posebnu cenu.' />
                                </span>
                            </th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide'>VREDNOST</th>
                            <th className='px-2 py-4 text-xs font-medium text-faint tracking-wide rounded-tr'>CENA ZA DECU</th>
                        </tr>
                    </thead>
                    <tbody className='divide-y'>
                        {filteredPrices.map((price, i) => {
                            const tourRoomIndex = tourRooms.current.findIndex(tourRoom => tourRoom.id == price.tour_room_id)
                            const room = rooms.current.find(r => r.id == tourRooms.current[tourRoomIndex].room_id)
                            const indexOfBooleanFields = prices.current.findIndex(p => p.id == price.id)

                            return (
                                <tr key={i} className='divide-x'>
                                    <td className='px-3 sm:px-5 py-2 sm:py-4 text-sm text-center'>
                                        {room?.name.toUpperCase()}
                                    </td>
                                    <td>
                                        <Checkbox
                                            id={'fixed-price-' + i}
                                            option={new CheckboxOption(
                                                new Variable(isFixedPrice.current[indexOfBooleanFields], (value) => {
                                                    isFixedPrice.current[indexOfBooleanFields] = value
                                                    setRerender(rerender + 1)
                                                })
                                            )}
                                            className='border-none shadow-none hover:shadow-none my-0.5'
                                            paddingY='4'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.fixed_room_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'fixed_room_price', value)}
                                            disabled={!isFixedPrice.current[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.base_price}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'base_price', value)}
                                            disabled={isFixedPrice.current[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td>
                                        <Checkbox
                                            id={'sofa-adult-price-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSofaAdultPrice.current[indexOfBooleanFields], (value) => {
                                                    hasSofaAdultPrice.current[indexOfBooleanFields] = value
                                                    setRerender(rerender + 1)
                                                })
                                            )}
                                            disabled={isFixedPrice.current[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none my-0.5'
                                            paddingY='4'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.sofa_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'sofa_adult_price', value)}
                                            disabled={isFixedPrice.current[indexOfBooleanFields] || !hasSofaAdultPrice.current[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td>
                                        <Checkbox
                                            id={'single-adult-price-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSingleAdultPrice.current[indexOfBooleanFields], (value) => {
                                                    hasSingleAdultPrice.current[indexOfBooleanFields] = value
                                                    setRerender(rerender + 1)
                                                })
                                            )}
                                            disabled={isFixedPrice.current[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none my-0.5'
                                            paddingY='4'
                                        />
                                    </td>
                                    <td>
                                        <TextField
                                            value={price.single_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'single_adult_price', value)}
                                            disabled={isFixedPrice.current[indexOfBooleanFields] || !hasSingleAdultPrice.current[indexOfBooleanFields]}
                                            className='border-none shadow-none hover:shadow-none text-center py-4'
                                        />
                                    </td>
                                    <td className='p-3'>
                                        <ChildPrices
                                            childPrices={childPrices}
                                            tourRooms={tourRooms.current}
                                            tour={tour}
                                            maxChildAge={property.current.max_child_age}
                                            tourRoomId={price.tour_room_id}
                                            transport={transportFilter as Transport}
                                            disabled={isFixedPrice.current[indexOfBooleanFields]}
                                        />
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div key={`mobile-${transportFilter}`} className='xl:hidden space-y-8'>
                {filteredPrices.map((price, i) => {
                    const tourRoomIndex = tourRooms.current.findIndex(tourRoom => tourRoom.id == price.tour_room_id)
                    const room = rooms.current.find(r => r.id == tourRooms.current[tourRoomIndex].room_id)
                    const indexOfBooleanFields = prices.current.findIndex(p => p.id == price.id)

                    return (
                        <div key={i} className='border rounded shadow p-10 pt-9 space-y-8'>
                            <div className='mx-auto w-fit'>
                                <div className='text-lg font-semibold text-center'>{room?.name.toUpperCase()}</div>
                                <Underline />
                            </div>
                            <div className='space-y-8'>
                                <Field label='Fiksna Cena'>
                                    <div className='grid grid-cols-2 items-center justify-center gap-8'>
                                        <Checkbox
                                            id={'fixed-price-mobile-' + i}
                                            option={new CheckboxOption(
                                                new Variable(isFixedPrice.current[indexOfBooleanFields], (value) => {
                                                    isFixedPrice.current[indexOfBooleanFields] = value
                                                    setRerender(rerender + 1)
                                                })
                                            )}
                                        />
                                        <TextField
                                            value={price.fixed_room_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'fixed_room_price', value)}
                                            disabled={!isFixedPrice.current[indexOfBooleanFields]}
                                            className='text-center h-[61.6px]'
                                        />
                                    </div>
                                </Field>

                                <Field label='Cena Po Osobi' className='w-1/2 mx-auto text-nowrap'>
                                    <TextField
                                        value={price.base_price}
                                        label='€'
                                        type='number'
                                        onChange={(value: number) => handlePriceChange(price.id, 'base_price', value)}
                                        disabled={isFixedPrice.current[indexOfBooleanFields]}
                                        className='text-center h-[61.6px]'
                                    />
                                </Field>

                                <Field
                                    label='Cena Za Pomoćni Ležaj'
                                    tooltip='Da li postoji posebna cena za odraslu osobu na pomoćnom ležaju.'
                                >
                                    <div className='grid grid-cols-2 items-center justify-center gap-8'>
                                        <Checkbox
                                            id={'sofa-adult-price-mobile-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSofaAdultPrice.current[indexOfBooleanFields], (value) => {
                                                    hasSofaAdultPrice.current[indexOfBooleanFields] = value
                                                    setRerender(rerender + 1)
                                                })
                                            )}
                                            disabled={isFixedPrice.current[indexOfBooleanFields]}
                                        />
                                        <TextField
                                            value={price.sofa_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'sofa_adult_price', value)}
                                            disabled={isFixedPrice.current[indexOfBooleanFields] || !hasSofaAdultPrice.current[indexOfBooleanFields]}
                                            className='text-center h-[61.6px]'
                                        />
                                    </div>
                                </Field>

                                <Field
                                    label='Cena Za Jednu Osobu'
                                    tooltip='Da li je soba dostupna jednoj osobi uz posebnu cenu.'
                                >
                                    <div className='grid grid-cols-2 items-center justify-center gap-8'>
                                        <Checkbox
                                            id={'single-adult-price-mobile-' + i}
                                            option={new CheckboxOption(
                                                new Variable(hasSingleAdultPrice.current[indexOfBooleanFields], (value) => {
                                                    hasSingleAdultPrice.current[indexOfBooleanFields] = value
                                                    setRerender(rerender + 1)
                                                })
                                            )}
                                            disabled={isFixedPrice.current[indexOfBooleanFields]}
                                        />
                                        <TextField
                                            value={price.single_adult_price || 0}
                                            label='€'
                                            type='number'
                                            onChange={(value: number) => handlePriceChange(price.id, 'single_adult_price', value)}
                                            disabled={isFixedPrice.current[indexOfBooleanFields] || !hasSingleAdultPrice.current[indexOfBooleanFields]}
                                            className='text-center h-[61.6px]'
                                        />
                                    </div>
                                </Field>

                                <Field label='Cena Za Decu'>
                                    <ChildPrices
                                        childPrices={childPrices}
                                        tourRooms={tourRooms.current}
                                        tour={tour}
                                        maxChildAge={property.current.max_child_age}
                                        tourRoomId={price.tour_room_id}
                                        transport={transportFilter as Transport}
                                        disabled={isFixedPrice.current[indexOfBooleanFields]}
                                    />
                                </Field>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function ChildPrices({ childPrices, tourRooms, tour, maxChildAge, tourRoomId, transport, disabled }: {
    childPrices: MutableRefObject<Child_Price[]>,
    tourRooms: Tour_Room[],
    tour: Tour,
    maxChildAge: number,
    tourRoomId: string,
    transport: Transport,
    disabled: boolean,
}) {
    const [rerender, setRerender] = useState<number>(0)
    // Use childPrices.current directly
    const filteredChildPrices: Child_Price[] = childPrices.current.filter(price => {
        const tourRoom = tourRooms.find(tr => tr.id == price.tour_room_id)
        return tourRoom?.tour_id == tour.id && price.transport_type == transport
    })

    // Sort by age_from for correct order
    const childPricesRoom: Child_Price[] = filteredChildPrices
        .filter(cp => cp.tour_room_id == tourRoomId)
        .sort((a, b) => a.age_from - b.age_from)

    // Helper to update a range and keep all ranges contiguous
    const updateRanges = (roomPrices: Child_Price[], changedIdx: number, newAgeTo: number) => {
        const updated = [...roomPrices]
        // Clamp newAgeTo
        let clampedAgeTo = Math.max(updated[changedIdx].age_from, Math.min(newAgeTo, maxChildAge - (updated.length - changedIdx - 1)))
        // Prevent overlap with previous
        if (changedIdx > 0 && clampedAgeTo <= updated[changedIdx - 1].age_to) {
            clampedAgeTo = updated[changedIdx - 1].age_to + 1
        }
        updated[changedIdx].age_to = clampedAgeTo
        // Update next ranges' age_from and age_to
        for (let i = changedIdx + 1; i < updated.length; i++) {
            updated[i].age_from = updated[i - 1].age_to + 1
            // Keep age_to >= age_from, but not above maxChildAge
            if (updated[i].age_to < updated[i].age_from) updated[i].age_to = updated[i].age_from
            if (updated[i].age_to > maxChildAge) updated[i].age_to = maxChildAge
        }
        // Merge back into allChildPrices
        const updatedAll = childPrices.current.map(price => {
            const idx = roomPrices.findIndex(p => p.id == price.id)
            return idx != -1 ? updated[idx] : price
        })
        childPrices.current = updatedAll
        setRerender(rerender + 1)
        return updated
    }

    const handleChildPriceChange = (id: string, field: keyof Child_Price, value: number) => {
        const roomPrices = childPricesRoom
        const currentIndex = roomPrices.findIndex(price => price.id == id)
        if (currentIndex == -1) return

        if (field == 'age_to') {
            const updatedRoomPrices = updateRanges(roomPrices, currentIndex, value)
            // Merge back into allChildPrices
            const updatedAll = childPrices.current.map(price => {
                const idx = roomPrices.findIndex(p => p.id == price.id)
                return idx != -1 ? updatedRoomPrices[idx] : price
            })
            childPrices.current = updatedAll
        }
        else {
            childPrices.current = childPrices.current.map(price =>
                price.id == id ? { ...price, [field]: value } : price
            )
        }
        setRerender(rerender + 1)
    }

    const addChildPrice = () => {
        const lastPrice = childPricesRoom[childPricesRoom.length - 1]
        const fromAge = lastPrice ? lastPrice.age_to + 1 : 0
        if (fromAge <= maxChildAge) {
            const newChildPrice: Child_Price = createEmptyChildPrice(tourRoomId, lastPrice?.transport_type || transport)
            newChildPrice.age_from = fromAge
            newChildPrice.age_to = fromAge // Start as a single year, user can expand
            childPrices.current = [...childPrices.current, newChildPrice]
            setRerender(rerender + 1)
        }
    }

    const removeChildPrice = (id: string) => {
        const roomPrices = childPricesRoom
        const idx = roomPrices.findIndex(price => price.id == id)
        if (idx == -1) return
        // Remove and update next range's age_from
        const updatedRoomPrices = roomPrices.filter((p, i) => i !== idx)
        for (let i = idx; i < updatedRoomPrices.length; i++) {
            if (i == 0) updatedRoomPrices[i].age_from = 0
            else updatedRoomPrices[i].age_from = updatedRoomPrices[i - 1].age_to + 1
            if (updatedRoomPrices[i].age_to < updatedRoomPrices[i].age_from) updatedRoomPrices[i].age_to = updatedRoomPrices[i].age_from
        }
        // Merge back into allChildPrices
        const updatedAll = childPrices.current.filter(price => price.tour_room_id != tourRoomId)
            .concat(updatedRoomPrices)
        childPrices.current = updatedAll
        setRerender(rerender + 1)
    }

    return (
        <div className='space-y-3'>
            {childPricesRoom.map((price, index) => (
                <div key={index} className='flex flex-wrap sm:flex-nowrap items-center gap-2.5'>
                    <div className='rounded w-5 text-center'>
                        {disabled ? '-' : price.age_from}
                    </div>
                    <span className='mx-1'>-</span>
                    <div className='w-24 flex items-center gap-2'>
                        <Slider
                            min={price.age_from}
                            max={maxChildAge}
                            step={1}
                            value={price.age_to}
                            onChange={(value) => handleChildPriceChange(price.id, 'age_to', value)}
                            disabled={disabled}
                        />
                    </div>
                    <div className='w-5 text-center'>{disabled ? '-' : price.age_to}</div>
                    <div className={`${disabled ? 'text-secondary' : ''}`}>god.</div>
                    <div className='flex-1 min-w-20 ml-1'>
                        <TextField
                            value={price.price}
                            label='€'
                            type='number'
                            onChange={(value: number) => handleChildPriceChange(price.id, 'price', value)}
                            className='text-center h-14 xl:h-auto'
                            disabled={disabled}
                        />
                    </div>
                    <button
                        type='button'
                        onClick={() => removeChildPrice(price.id)}
                        className={`${disabled ? 'text-secondary' : 'text-red-600 hover:text-red-500'}`}
                        disabled={disabled}
                    >
                        <ClearIcon fontSize='small' />
                    </button>
                </div>
            ))}
            {(childPricesRoom.length == 0 || childPricesRoom[childPricesRoom.length - 1].age_to < maxChildAge) &&
                <button
                    type='button'
                    onClick={addChildPrice}
                    className={`flex items-center gap-2 ${disabled ? 'text-secondary' : 'text-primary hover:text-highlight'}`}
                    disabled={disabled}
                >
                    <AddIcon fontSize='small' />
                    <span>Dodaj Cenu za Decu</span>
                </button>
            }
        </div>
    )
}

function Footer({ isPending, handleSubmit, alert, alertMessage }: { isPending: boolean, handleSubmit: () => void, alert: Variable<boolean>, alertMessage: string }) {
    return (
        <div className='flex justify-between relative'>
            <div />
            <div>
                <ApproveButton onClick={handleSubmit}>
                    {isPending ? 'Čuvanje...' : 'Sačuvaj Izmene'}
                    <SaveAltIcon fontSize='small' className='ml-1 pb-0.5' />
                </ApproveButton>
            </div>
            <Alert
                enabled={alert.get}
                message={alertMessage}
                onClose={() => alert.set(false)}
            />
        </div>
    )
}

function Label({ label }: { label: string }) {
    return (
        <div className='font-semibold text-base text-center leading-none'>
            {label}
        </div>
    )
}

function SectionTitle({ title }: { title: string }) {
    return (
        <div className='text-xl font-bold leading-none -mt-2 w-fit mx-auto tracking-wide'>
            {title}
            <Underline />
        </div>
    )
}

function AmenityButton({ amenity, isActive, onClick }: { amenity: Option, isActive: boolean, onClick: () => void }) {
    const [localValue, setLocalValue] = useState<boolean>(isActive)

    const onChange = useCallback(() => {
        setLocalValue(!localValue)
        onClick()
    }, [localValue, onClick])

    return (
        <FilterButton
            label={amenity.label}
            icon={<amenity.icon fontSize='small' />}
            selected={localValue}
            onClick={onChange}
            className='flex justify-center duration-100'
            paddingY='4'
        />
    )
}

function Description({ content, onChange }: { content: JSONContent, onChange: (content: JSONContent) => void }) {
    return (
        <div className='rounded shadow hover:shadow-hover transition-all duration-300 pb-1'>
            <RichTextEditor
                content={content}
                onChange={onChange}
                className='p-7 px-9'
            />
        </div>
    )
}

function RemoveButton({ onClick }: { onClick: () => void }) {
    return (
        <button
            type='button'
            onClick={onClick}
            className='absolute top-4 left-4 bg-red-600 hover:bg-red-500 text-white p-1.5 rounded-full transition-all duration-200'
        >
            <ClearIcon fontSize='small' />
        </button>
    )
}

function AddButton({ onClick, className, disabled }: { onClick: () => void, className?: string, disabled?: boolean }) {
    return (
        <button type='button' onClick={disabled ? undefined : onClick} className={`rounded bg-secondary shadow hover:shadow-hover transition-shadow duration-200 ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <AddIcon fontSize='large' />
        </button>
    )
}

function Field({ label, tooltip, children, className }: { label: string, tooltip?: string, children: React.ReactNode, className?: string }) {
    return (
        <div className={`space-y-3.5 ${className}`}>
            <div className='relative justify-self-center px-2.5'>
                <Label label={label} />
                {tooltip && <TooltipLabel label={tooltip} />}
            </div>
            {children}
        </div>
    )
}

function TooltipLabel({ label }: { label: string }) {
    return (
        <div className='absolute -top-1 -right-0.5 cursor-pointer group'>
            <span className='text-primary sm:text-sm font-semibold'>?</span>
            <Tooltip position='left' className='w-44'>
                {label}
            </Tooltip>
        </div>
    )
}
