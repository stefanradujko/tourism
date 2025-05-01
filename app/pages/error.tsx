'use client'

import Message from "@/app/components/ui/message"
import ErrorIcon from '@mui/icons-material/Error'

export default function ErrorBoundry() {
    return (
        <Message
            title="Greška"
            message="Molimo pokušajte ponovo!"
            icon={<ErrorIcon className='text-red-500' style={{ fontSize: '3.5rem' }} />}
        />
    )
}