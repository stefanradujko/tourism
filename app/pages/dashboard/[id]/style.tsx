"use client"

import Button from "@/app/components/ui/button";
import Select from "@/app/components/ui/select";
import { Property, Room, Tour, Image, SelectOptions, Variable } from "@/app/lib/utils";
import { createTheme, GlobalStyles, Rating, ThemeProvider } from "@mui/material";
import { pink } from "@mui/material/colors";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import { useState, useTransition } from "react";
import { upsert } from "@/app/api/actions/upsert";
import ClearIcon from '@mui/icons-material/Clear';
import { useRouter } from "next/navigation";
import RichTextEditor from "@/app/components/ui/rich-text-editor";

function ConfirmationDialog({ isOpen, onClose, onConfirm, title, message }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, title: string, message: string }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
                <h3 className="text-xl font-semibold mb-4">{title}</h3>
                <p className="text-gray-600 mb-6">{message}</p>
                <div className="flex justify-end gap-4">
                    <Button onClick={onClose} >
                        Otkaži
                    </Button>
                    <Button
                        onClick={onConfirm}
                        className="bg-red-500 hover:bg-red-600"
                    >
                        Obriši
                    </Button>
                </div>
            </div>
        </div>
    );
}

function Label({ label }: { label: string }) {
    return (
        <div className="font-medium text-gray-700">
            {label}
        </div>
    )
}

function TextArea({ value, onChange }: { value: string | undefined, onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void }) {
    return (
        <textarea
            value={value}
            onChange={onChange}
            rows={4}
            className="w-full h-full resize-none px-3 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none hover:shadow-md hover:border-primary focus:border-primary"
        />
    )
}
function InputField({ value, type = 'text', onChange }: { value: string | number | undefined, type?: 'text' | 'number', onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
    return (
        <input
            type={type}
            value={value}
            onChange={onChange}
            className="hover:shadow-md hover:border-primary w-full px-3 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:border-primary"
        />
    )
}

export default function Style({ paramProperty, paramImages, paramTours, paramRooms }: { paramProperty: Property, paramImages: Image[], paramTours: Tour[], paramRooms: Room[] }) {
    const [property, setProperty] = useState<Property>(paramProperty);
    const [images, setImages] = useState<Image[]>(paramImages);
    const [tours, setTours] = useState<Tour[]>(paramTours);
    const [rooms, setRooms] = useState<Room[]>(paramRooms);
    const [isPending, startTransition] = useTransition();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const tourOfferOptions: SelectOptions[] = [
        {
            value: 'STANDARD',
            label: 'Standard',
            icon: <div className='w-6' />
        },
        {
            value: 'FIRST_MINUTE',
            label: 'First Minute',
            icon: <div className='w-6' />
        },
        {
            value: 'LAST_MINUTE',
            label: 'Last Minute',
            icon: <div className='w-6' />
        }
    ]

    const tourMealPlanOptions: SelectOptions[] = [
        {
            value: 'BREAKFAST',
            label: 'Breakfast',
            icon: <div className='w-6' />
        },
        {
            value: 'HALF_BOARD',
            label: 'Half Board',
            icon: <div className='w-6' />
        },
        {
            value: 'FULL_BOARD',
            label: 'Full Board',
            icon: <div className='w-6' />
        },
        {
            value: 'ALL_INCLUSIVE',
            label: 'All Inclusive',
            icon: <div className='w-6' />
        }
    ]

    const propertyTypeOptions: SelectOptions[] = [
        {
            value: 'Apartment',
            label: 'Apartment',
            icon: <div className='w-6' />
        },
        {
            value: 'Hotel',
            label: 'Hotel',
            icon: <div className='w-6' />
        },
        {
            value: 'Ship',
            label: 'Ship',
            icon: <div className='w-6' />
        }
    ]

    const tourTransportOptions: SelectOptions[] = [
        {
            value: 'ORGANIZED',
            label: 'Organized',
            icon: <div className='w-6' />
        },
        {
            value: 'OWN',
            label: 'Own',
            icon: <div className='w-6' />
        },
        {
            value: 'MIXED',
            label: 'Mixed',
            icon: <div className='w-6' />
        }
    ]
    const router = useRouter();
    const handleDeleteProperty = () => {
        setShowDeleteDialog(true);
    }
    const handleConfirmDelete = () => {
        if (property.id != "") {
            console.log('Deleting existing property:', property.id);
        }
        setShowDeleteDialog(false);
        router.push('/pages/dashboard');
    }

    const handleAddRoom = () => {
        const newRoom: Room = {
            id: Date.now().toString(),
            tourId: '',
            name: '',
            size: 0,
            numDoubleBeds: 0,
            numSingleBeds: 0,
            numSofaBeds: 0,
            totalPrice: 0,
            tv: false,
            balcony: false,
            airCondition: false,
            fridge: false,
            kitchen: false,
            privateBathroom: false
        };
        setRooms(prev => [...prev, newRoom]);
    };

    const handleAddImage = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const newImage: Image = {
                        //no id?
                        id: Date.now().toString(),
                        imageUrl: e.target?.result as string,
                        propertyId: property.id
                    };
                    setImages(prev => [...prev, newImage]);
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    }

    async function handleSubmit(): Promise<void> {
        startTransition(async () => {
            await upsert({ property, rooms, tours, images })
        })
    }

    const handlePropertyChange = (field: keyof Property, value: any) => {
        setProperty(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleDeleteRoom = (roomId: string) => {
        setRooms(prev => prev.filter(room => room.id !== roomId));
    };

    const handleRoomChange = (roomId: string, field: keyof Room, value: any) => {
        setRooms(prev => prev.map(room => room.id === roomId ? { ...room, [field]: value } : room));
    };

    const handleTourChange = (index: number, field: keyof Tour, value: any) => {
        setTours(prev => prev.map((tour, i) =>
            i === index ? { ...tour, [field]: value } : tour
        ));
    };

    const handleAddTour = () => {
        const newTour: Tour = {
            id: Date.now().toString(),
            startDate: new Date(),
            numDays: 7,
            transport: 'ORGANIZED',
            mealPlan: 'BREAKFAST',
            offer: 'STANDARD',
            discount: 0
        };
        setTours(prev => [...prev, newTour]);
    };

    const handleDeleteTour = (tourId: string) => {
        setTours(prev => prev.filter(tour => tour.id !== tourId));
    };

    const theme = createTheme({
        palette: {
            primary: {
                main: pink[800],
                dark: pink[700]
            },
        },
        typography: {
            caption: {
                fontSize: '19px',
            },
            fontFamily: [
            ].join(','),
        },
    })


    return (
        <div className="p-6 pt-10 bg-white">
            <form className="space-y-4">
                <ConfirmationDialog
                    isOpen={showDeleteDialog}
                    onClose={() => setShowDeleteDialog(false)}
                    onConfirm={handleConfirmDelete}
                    title="Brisanje objekta"
                    message="Da li ste sigurni da želite da obrišete ovaj objekat? Ova akcija je nepovratna."
                />
                {/* Basic Information */}
                <h1 className="text-3xl font-bold text-center">Izmeni</h1>
                <div className='grid grid-cols-2 gap-4'>
                    <h2 className="text-xl font-semibold">Informacije o objektu</h2>
                </div>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-8'>
                    <div className="space-y-4">
                        <Label label="Ime objekta" />
                        <InputField value={property.name} onChange={(e) => handlePropertyChange('name', e.target.value)} />
                        <div className="grid grid-cols-2 gap-4">
                            <Label label="Tip objekta" />
                            <Label label="Broj zvezdica" />
                        </div>
                        <div className="grid grid-cols-2 gap-4 items-center">
                            <Select options={propertyTypeOptions} selectedOption={new Variable(property.type, (value) => handlePropertyChange('type', value))} />
                            <Rating value={property.stars}
                                onChange={(_event, value: number | null) => handlePropertyChange('stars', value)}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Label label="Država" />
                            <Label label="Lokacija" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <InputField value={property.country} onChange={(e) => handlePropertyChange('country', e.target.value)} />
                            <InputField value={property.location} onChange={(e) => handlePropertyChange('location', e.target.value)} />
                        </div>
                    </div>
                    {/* Description */}
                    <div className="flex flex-col gap-4">
                        <Label label="Opis objekta" />
                        <RichTextEditor
                            content={property.description}
                            onChange={(content) => handlePropertyChange('description', content)}
                            placeholder="Unesite opis objekta..."
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Slike</h2>
                        <Button onClick={handleAddImage}>
                            Dodaj sliku
                        </Button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                        {images.map((image) => (
                            <div key={image.id} className="relative group">
                                <img
                                    src={image.imageUrl}
                                    alt="Property"
                                    className="w-full h-36 object-cover rounded-lg"
                                />
                                <button
                                    onClick={() => setImages(prev => prev.filter(img => img.id !== image.id))}
                                    className="absolute top-2 right-2 bg-red-500 text-white px-1.5 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <ClearIcon fontSize="small" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-8'>
                    {/* Additional Info */}
                    <div className="flex flex-col gap-4">
                        <h2 className="text-xl font-semibold">Dodatne informacije</h2>
                        <RichTextEditor
                            content={property.additionalInfo}
                            onChange={(content) => handlePropertyChange('additionalInfo', content)}
                            placeholder="Unesite dodatne informacije..."
                        />
                    </div>

                    {/* Amenities */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold">Benefiti objekta</h2>
                        <div className="grid grid-cols-2 gap-4">
                            {Object.entries({
                                beach: 'Beach Access',
                                skiTrack: 'Ski Track',
                                parking: 'Parking',
                                spa: 'Spa',
                                pool: 'Pool',
                                gym: 'Gym',
                                wifi: 'WiFi',
                                restaurant: 'Restaurant',
                                bar: 'Bar'
                            }).map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => handlePropertyChange(key as keyof Property, !property[key as keyof Property])}
                                    className={`px-4 py-2.5 rounded-full font-medium border border-gray-300 ${property[key as keyof Property]
                                        ? 'bg-primary text-white border-primary'
                                        : 'bg-white text-gray-700 hover:text-primary hover:border-primary'
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Rooms Section */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Sobe</h2>
                        <button
                            type="button"
                            onClick={handleAddRoom}
                            className="px-4 py-3 bg-primary text-white font-medium rounded-lg hover:bg-pink-700 hover:scale-105 transition-all duration-100 ease-linear active:scale-100"
                        >
                            Dodaj sobu
                        </button>
                    </div>

                    <div className="space-y-4">
                        {rooms.map((room) => (
                            <div key={room.id} className="border rounded-lg p-4 space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-medium">Room Details</h3>
                                    <Button onClick={() => handleDeleteRoom(room.id)}>
                                        Delete
                                    </Button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <Label label="Ime sobe" />
                                        <InputField value={room.name} onChange={(e) => handleRoomChange(room.id, 'name', e.target.value)} />
                                    </div>

                                    <div>
                                        <Label label="Velicina (m²)" />
                                        <InputField value={room.size} type='number' onChange={(e) => handleRoomChange(room.id, 'size', Number(e.target.value))} />
                                    </div>

                                    <div>
                                        <Label label="Br. Bračnih kreveta" />
                                        <InputField value={room.numDoubleBeds} type='number' onChange={(e) => handleRoomChange(room.id, 'numDoubleBeds', Number(e.target.value))} />
                                    </div>

                                    <div>
                                        <Label label="Br. Standardnih kreveta" />
                                        <InputField value={room.numSingleBeds} type='number' onChange={(e) => handleRoomChange(room.id, 'numSingleBeds', Number(e.target.value))} />
                                    </div>

                                    <div>
                                        <Label label="Br. Pomoćnih ležaja" />
                                        <InputField value={room.numSofaBeds} type='number' onChange={(e) => handleRoomChange(room.id, 'numSofaBeds', Number(e.target.value))} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {Object.entries({
                                        tv: 'TV',
                                        balcony: 'Balcony',
                                        airCondition: 'Air Condition',
                                        fridge: 'Fridge',
                                        kitchen: 'Kitchen',
                                        privateBathroom: 'Private Bathroom'
                                    }).map(([key, label]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => handleRoomChange(room.id, key as keyof Room, !room[key as keyof Room])}
                                            className={`px-4 py-2.5 rounded-full font-medium border border-gray-300 ${room[key as keyof Room]
                                                ? 'bg-primary text-white border-primary'
                                                : 'bg-white text-gray-700 hover:text-primary hover:border-primary'
                                                }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tours Section */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Ture</h2>
                        <Button onClick={handleAddTour}>
                            Dodaj turu
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {tours.map((tour, index) => (
                            <div key={tour.id} className="border rounded-lg p-4 space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-medium">Tura {index + 1}</h3>
                                    <Button onClick={() => handleDeleteTour(tour.id)}>
                                        Delete
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <Label label="Početni datum" />

                                        <ThemeProvider theme={theme}>
                                            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="sr">
                                                <GlobalStyles styles={{
                                                    '.MuiPickersPopper-root .MuiPaper-root': {
                                                        borderRadius: '0.5rem'
                                                    },
                                                }} />
                                                <DatePicker
                                                    sx={{
                                                        '& .MuiInputBase-input': {
                                                            padding: '0.75rem',
                                                        },
                                                        '& .MuiInputBase-input.MuiOutlinedInput-input': {
                                                            padding: '0.6rem',
                                                        },
                                                        '& .MuiInputAdornment-root .MuiSvgIcon-root': {
                                                            color: pink[800]
                                                        },
                                                        '& .MuiOutlinedInput-root': {
                                                            '& fieldset': {
                                                                borderRadius: '0.5rem',
                                                                borderColor: 'rgb(209 213 219)',
                                                            },
                                                            '&:hover fieldset': {
                                                                borderColor: pink[800],
                                                            },
                                                            '&.Mui-focused fieldset': {
                                                                borderColor: pink[800],
                                                            },
                                                        },
                                                    }}
                                                    value={dayjs(tour.startDate)}
                                                    onChange={(newDate) => handleTourChange(index, 'startDate', newDate)}
                                                    disablePast
                                                    className='rounded-lg hover:shadow-md'
                                                />
                                            </LocalizationProvider>
                                        </ThemeProvider>
                                    </div>

                                    <div>
                                        <Label label="Broj dana" />
                                        <InputField value={tour.numDays} type='number' onChange={(e) => handleTourChange(index, 'numDays', Number(e.target.value))} />
                                    </div>

                                    <div>
                                        <Label label="Transport" />
                                        <Select options={tourTransportOptions} selectedOption={new Variable(tour.transport, (value) => handleTourChange(index, 'transport', value))} />
                                    </div>

                                    <div>
                                        <Label label="Plan hranjenja" />
                                        <Select options={tourMealPlanOptions} selectedOption={new Variable(tour.mealPlan, (value) => handleTourChange(index, 'mealPlan', value))} />
                                    </div>

                                    <div>
                                        <Label label="Ponuda" />
                                        <Select options={tourOfferOptions} selectedOption={new Variable(tour.offer, (value) => handleTourChange(index, 'offer', value))} />
                                    </div>

                                    {(tour.offer === 'FIRST_MINUTE' || tour.offer === 'LAST_MINUTE') && (
                                        <div>
                                            <Label label="Popust (%)" />
                                            <InputField value={tour.discount} type='number' onChange={(e) => handleTourChange(index, 'discount', Number(e.target.value))} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Cena</h2>
                </div>

                <div className="flex justify-between">
                    <Button onClick={handleDeleteProperty}>
                        Obriši objekat
                    </Button>
                    <Button disabled={isPending} onClick={handleSubmit}>
                        {isPending ? 'Čuvanje...' : 'Sačuvaj izmene'}
                    </Button>
                </div>
            </form >
        </div >
    );
}