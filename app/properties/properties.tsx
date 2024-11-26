import prisma from "../lib/db";
import { SearchParams } from "../lib/utils";
import { Property } from "../lib/utils"

// const compareByPrice = (first: Property, second: Property) => {
//     if (Number(first.price) > Number(second.price))
//         return 1
//     return -1
// }

// const compareByStars = (first: Property, second: Property) => {
//     if (Number(first.stars) < Number(second.stars))
//         return 1
//     return -1
// }

// const compareFunctions = new Map()
// compareFunctions.set("cena", compareByPrice)
// compareFunctions.set("broj zvezdica", compareByStars)
// compareFunctions.set("podrazumevano", undefined)
// compareFunctions.set("", undefined)

// properties.sort(compareFunctions.get(params?.sortBy))
export default async function Properties({ params }: { params: SearchParams | undefined }) {
    const paramLocation: string | undefined = params?.location
    const paramStartDate: string | undefined = params?.startDate
    const paramNumPeople: string | undefined = params?.numPeople
    if (!paramLocation || !paramStartDate || !paramNumPeople) {
        return
    }
    const paramAppartment = params?.appartment
    const paramHotel = params?.hotel
    const paramStars = parseInt(params?.stars || "1")

    const res = await prisma.property.findMany({
        where: {
            OR: [
                {
                    country: paramLocation
                },
                {
                    location: paramLocation
                },
                //needed?
                {
                    name: paramLocation
                }
            ],
            OR: [
                {
                    type: paramAppartment
                },
                {
                    type: paramHotel
                }
            ],
            stars: {
                gte: paramStars
            },
            // price: {
            //     gte: parseInt(params?.priceFrom || "10"),
            //     lte: parseInt(params?.priceTo || "10000")
            // }
        }
    })
    console.log(res)
    return (
        <div>
            <ul>
                {res.map((property) => {
                    return <li key={property.id}>
                        <div>
                            Name:
                            {property.name}
                        </div>
                        <div>
                            Stars:
                            {property.stars}
                        </div>
                    </li>
                })}
            </ul>
        </div>
    );
}