import { logout } from "@/app/api/actions/auth";

export default function Logout() {
    return (
        <form action={logout} className="flex justify-center items-center h-full">
            <button className="rounded-lg px-4 py-3 bg-primary hover:bg-pink-700 text-white font-medium text-xl "
                type="submit">
                Odjava
            </button>
        </form>
    );
}