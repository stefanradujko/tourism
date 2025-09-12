import Underline from "./underline";

export default function PageTitle({ title, description }: { title: string, description: string }) {
    return (
        <div className='text-center space-y-5'>
            <h1 className='text-4xl font-bold w-fit mx-auto'>
                {title}
                <Underline className='mt-1' />
            </h1>
            <p className='text-faint leading-normal tracking-wide max-w-2xl mx-auto'>
                {description}
            </p>
        </div>
    )
}