'use client'

import Message from "@/app/components/ui/message"

export default function ErrorBoundry() {
    return (
        <Message
            title="Greška"
            message="Molimo pokušajte ponovo!"
            type="error"
        />
    )
}