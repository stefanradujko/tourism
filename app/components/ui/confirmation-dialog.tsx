import ApproveButton from '@/app/components/ui/approve-button'
import DeclineButton from '@/app/components/ui/decline-button'

export default function ConfirmationDialog({ onClose, onConfirm, title, message }: { onClose: () => void, onConfirm: () => void, title: string, message: string }) {
    return (
        <div className='fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50'>
            <div className='bg-white border shadow rounded max-w-md p-5 space-y-5'>
                <div className='text-xl font-semibold text-center leading-none'>{title}</div>
                <div>{message}</div>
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
