import ApproveButton from '@/app/components/ui/approve-button'
import DeclineButton from '@/app/components/ui/decline-button'
import Underline from './underline';

export default function ConfirmationDialog({
    onClose,
    onConfirm,
    title,
    children
}: {
    onClose: () => void,
    onConfirm: () => void,
    title: string,
    children: React.ReactNode
}) {
    return (
        <div className='fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50'>
            <div className='bg-white border shadow rounded max-w-md p-10 space-y-9'>
                <div className='text-2xl font-bold mx-auto w-fit -mt-1'>
                    <span>{title}</span>
                    <Underline />
                </div>
                <div>{children}</div>
                <div className='flex justify-between gap-4'>
                    <div>
                        <DeclineButton onClick={onClose}>
                            Odustani
                        </DeclineButton>
                    </div>
                    <div>
                        <ApproveButton onClick={() => { onConfirm(); onClose() }}>
                            Potvrdi
                        </ApproveButton>
                    </div>
                </div>
            </div>
        </div>
    )
}
