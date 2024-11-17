class Property {
    id: number;
    name: string;
    price: number;
    stars: number;
    constructor(id: number, name: string, price: number, stars: number) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.stars = stars;
    }
}

const compareByPrice = (first: Property, second: Property) => {
    if (Number(first.price) > Number(second.price))
        return 1
    return -1
}

const compareByStars = (first: Property, second: Property) => {
    if (Number(first.stars) < Number(second.stars))
        return 1
    return -1
}

const compareFunctions=new Map()
compareFunctions.set("cena",compareByPrice)
compareFunctions.set("broj zvezdica",compareByStars)
compareFunctions.set("podrazumevano",undefined)
compareFunctions.set("",undefined)

export default async function Properties({
    sortBy,
    page
}: {
    sortBy: string,
    page: number
}) {
    let data = await fetch('http://localhost:3000/properties')
    let properties = await data.json()
    properties.sort(compareFunctions.get(sortBy))

    return (
        <div>
            <ul>
                {properties.map((property: Property) => {
                    return <li key={property.id}>
                        <div>
                            Name:
                            {property.name}
                        </div>
                        <div>
                            Price:
                            {property.price}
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