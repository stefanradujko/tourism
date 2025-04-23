import { validateUser } from "@/app/api/actions/auth";
import Link from "next/link";
import { Role } from "@prisma/client";

export default async function Profile() {
    const userRole = await validateUser()

    return (
        <Link href={userRole == Role.VENDOR ? "/pages/manage-posts" : userRole == Role.USER ? "/pages/logout" : "/pages/login"} className="h-full flex items-center justify-center drop-shadow group-hover/button:drop-shadow-faint ">
            {userRole == Role.VENDOR || userRole == Role.USER ? 'Profil' : 'Login'}
        </Link>
    );
}