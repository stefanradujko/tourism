import { Rating as MuiRating } from '@mui/material';

export default function Rating({ value, onChange, className }: { value: number, onChange: (value: number | null) => void, className?: string }) {
    const starLabels: { [index: number]: string } = {
        1: '1+',
        2: '2+',
        3: '3+',
        4: '4+',
        5: '5',
    }
    return (
        <div className={`flex justify-center items-center gap-3 font-semibold text-lg ${className}`}>
            <MuiRating
                value={value}
                onChange={(_event, value) => onChange(value)}
                size='large'
            />
            <div className='pt-1'>{starLabels[value]}</div>
        </div>
    );
}