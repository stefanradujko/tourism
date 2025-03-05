import PropertyDetails from "@/app/api/properties/[id]/property-details"
import { PropertyParams } from "@/app/lib/utils";
import { Suspense } from "react";

export default async function Property(props: { searchParams: Promise<PropertyParams> | undefined }) {
    if (!props.searchParams)
        return
    const params = await props.searchParams
    if (!params.id || !params.location || !params.numPeople || !params.startDate) {
        return null
    }

    return (
        <Suspense>
            <PropertyDetails searchParams={props.searchParams} />
        </Suspense>
    );
}