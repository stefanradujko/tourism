export default function BottomBar() {
    return (
        <div className="h-full bg-[url('../public/bottom.jpg')] bg-fixed p-4 grid grid-cols-3 justify-items-center">
            <div className=" text-white">
                <div className="font-semibold text-lg text-orange-700">
                    INFORMACIJE
                </div>
                <div>
                    Politika privatnosti
                </div>
            </div>
        </div>
    );
}