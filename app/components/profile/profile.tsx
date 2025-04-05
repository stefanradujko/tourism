import { isVendor } from "@/app/api/actions/auth";
import Link from "next/link";

export default async function Profile() {
    const vendor = await isVendor()

    return (
        <Link href={vendor ? "/pages/dashboard" : "/pages/agencies"} className="h-full flex items-center justify-center drop-shadow group-hover/button:drop-shadow-faint ">
            {vendor ? 'Profil' : 'Agencije'}
        </Link>
    );
}