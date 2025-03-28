import { isVendor } from "@/app/api/actions/auth";
import Link from "next/link";

export default async function Profile() {
    const vendor = await isVendor()

    return (
        <>
            {vendor &&
                <div className="sm:w-32 group-hover/topbar:bg-primary transition-all duration-300 ease-linear">
                    <Link href="/pages/dashboard" className="h-full group/button relative flex justify-center items-center text-xl hover:bg-white hover:text-primary transition-all duration-300 ease-in">
                        <span className="absolute bottom-0 left-0 w-0 h-1 bg-primary transition-all duration-1000 group-hover/button:w-full"></span>
                        Ture
                    </Link>
                </div>
            }
        </>
    );
}