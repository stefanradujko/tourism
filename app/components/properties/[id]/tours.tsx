import { Tour } from "@/app/lib/utils";

export default function Tours({ tours }: { tours: Tour[] }) {
    return (
        <ul>
            {tours.map((tour) => {
                return <li key={tour.id}>
                    <div>
                        Room:
                        {tour.roomName}
                    </div>
                    <div>
                        Price:
                        {tour.pricePerPerson}
                    </div>
                </li>
            })}
        </ul>
    );
}