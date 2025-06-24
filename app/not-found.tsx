import Underline from '@/app/components/ui/underline'

export default function NotFound() {
    return (
        <div className='h-screen bg-[url("/proprietery/not_found.jpg")] bg-cover bg-center flex justify-center items-center'>
            <div className='text-4xl font-bold text-white drop-shadow text-center'>
                404 Stranica nije pronađena
                <Underline />
            </div>
        </div>
    )
}