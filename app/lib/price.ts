import { Prisma } from '@prisma/client'

/**
 * Generates the SQL fragment for child price calculation, including CTEs and CASE logic, parameterized by adults, children, and baby presence.
 * @param numAdults Number of adults
 * @param childrenAgeArray Array of children ages
 * @param babyPresent Boolean indicating if a baby is present
 * @returns Prisma SQL template for price calculation
 */
export function getChildPriceCalculationsSQL({ childrenAgeArray, babyPresent }: { childrenAgeArray: number[], babyPresent: boolean }) {
    // CTEs and CASE logic as used in search-results/[id]/page.tsx and page.tsx
    return Prisma.sql`
        WITH first_baby AS (
            SELECT 
                Tour_Room.id as tour_room_id,
                MIN(child_age) as first_baby_age
            FROM Tour_Room
            CROSS JOIN unnest(${childrenAgeArray}::int[]) as child_age
            WHERE child_age <= 2
            GROUP BY Tour_Room.id
        ),
        child_prices AS (
            SELECT 
                Tour_Room.id as tour_room_id,
                Child_Price.transport_type as transport,
                SUM(
                    CASE 
                        WHEN (Child_Price.age_from <= child_age AND Child_Price.age_to >= child_age)
                            AND (
                                child_age > 2 
                                OR NOT (${babyPresent} AND Room_Type.additional_baby)
                                OR NOT EXISTS (
                                    SELECT 1 
                                    FROM first_baby fb 
                                    WHERE fb.tour_room_id = Tour_Room.id 
                                    AND fb.first_baby_age = child_age
                                )
                            )
                        THEN Child_Price.price
                        ELSE 0
                    END
                ) as child_total_price
            FROM Tour_Room
            CROSS JOIN unnest(${childrenAgeArray}::int[]) as child_age
            LEFT JOIN Child_Price ON Child_Price.tour_room_id = Tour_Room.id
            JOIN Room_Type ON Tour_Room.room_id = Room_Type.id
            GROUP BY Tour_Room.id, Child_Price.transport_type
        ),
        child_counts AS (
            SELECT 
                Property.id,
                (SELECT COUNT(*) FROM unnest(${childrenAgeArray}::int[]) AS age WHERE age > Property.max_child_age) as exceeding_count
            FROM Property
        )
    `;
}

/**
 * Generates the CASE/ROUND SQL expression for total price calculation, parameterized by adults and children.
 * @param numAdults Number of adults
 * @param numChildren Number of children
 * @returns SQL string for price calculation
 */
export function getTotalPriceSQL({ numAdults, numChildren }: { numAdults: number, numChildren: number }) {
    return `ROUND((
        CASE 
            WHEN Price.fixed_room_price IS NOT NULL THEN Price.fixed_room_price
            WHEN Price.single_adult_price IS NOT NULL AND ((${numAdults} = 1 AND ${numChildren} = 0) OR (child_counts.exceeding_count = 1 and ${numAdults} = 0))
                THEN Price.single_adult_price
            ELSE
                CASE 
                    WHEN Price.sofa_adult_price IS NOT NULL AND ${numAdults} + child_counts.exceeding_count > 2 * Room_Type.double_beds + Room_Type.single_beds
                        THEN Price.base_price * (Room_Type.double_beds * 2 + Room_Type.single_beds) + 
                            Price.sofa_adult_price * (${numAdults} + child_counts.exceeding_count - Room_Type.double_beds * 2 - Room_Type.single_beds)
                    ELSE Price.base_price * (${numAdults} + child_counts.exceeding_count)
                END + COALESCE(child_prices.child_total_price, 0)
        END
    ) * (1 - COALESCE(Tour.discount::numeric, 0)), 2)::double precision`;
}

export async function convertToRSD(amountInEUR: number): Promise<number> {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/EUR')
    const data = await response.json()
    return parseFloat((amountInEUR * data.rates.RSD).toFixed(2))
}

export function generateReferenceNumber(): string {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 10)
}