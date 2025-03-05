"use client"

export default function ErrorBoundry() {
    return (
        <div className="flex flex-col w-full h-screen items-center justify-center gap-8">
            <div className="text-6xl font-bold">
                Greška!
            </div>
            <div className="text-4xl font-bold">
                Molim pokušajte ponovo
            </div>
        </div>
    );
}