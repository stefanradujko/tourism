import { RoomAggregate, ImageBasics, PropertyAggregate } from "@/app/lib/utils";
import { Tour } from "@prisma/client";

export async function upsert({ property, rooms, tours, images }: { property: PropertyAggregate, rooms: RoomAggregate[], tours: Tour[], images: ImageBasics[] }) {
    // const [addedProperty, ...results] = await Promise.all([
    //     // Upsert property
    //     prisma.$queryRaw<Property>`
    //         INSERT INTO "Property" (
    //             id, name, country, location, description, "additionalInfo", 
    //             type, stars, restaurant, bar, gym, parking, spa, pool, 
    //             wifi, beach, "skiTrack", games, "agencyId"
    //         )
    //         VALUES (
    //             ${property.id}, ${property.name}, ${property.country}, ${property.location}, 
    //             ${property.description}, ${property.additionalInfo}, ${property.type}, 
    //             ${property.stars}, ${property.restaurant}, ${property.bar}, ${property.gym}, 
    //             ${property.parking}, ${property.spa}, ${property.pool}, ${property.wifi}, 
    //             ${property.beach}, ${property.skiTrack}, ${property.games}, ${property.agencyId}
    //         )
    //         ON CONFLICT (id) DO UPDATE SET
    //             name = EXCLUDED.name,
    //             country = EXCLUDED.country,
    //             location = EXCLUDED.location,
    //             description = EXCLUDED.description,
    //             "additionalInfo" = EXCLUDED."additionalInfo",
    //             type = EXCLUDED.type,
    //             stars = EXCLUDED.stars,
    //             restaurant = EXCLUDED.restaurant,
    //             bar = EXCLUDED.bar,
    //             gym = EXCLUDED.gym,
    //             parking = EXCLUDED.parking,
    //             spa = EXCLUDED.spa,
    //             pool = EXCLUDED.pool,
    //             wifi = EXCLUDED.wifi,
    //             beach = EXCLUDED.beach,
    //             "skiTrack" = EXCLUDED."skiTrack",
    //             games = EXCLUDED.games,
    //             "agencyId" = EXCLUDED."agencyId"
    //         RETURNING *
    //     `,
    //     // Batch upsert rooms
    //     prisma.$queryRaw`
    //         INSERT INTO "Room" (
    //             id, name, "numSingleBeds", "numDoubleBeds", "numSofaBeds",
    //             size, balcony, "airCondition", fridge, kitchen, "privateBathroom",
    //             tv, "propertyId", "numRequiredAdults", "numOptionalPeople",
    //             "onlyOptionalChildren"
    //         )
    //         SELECT * FROM UNNEST(
    //             ${rooms.map(r => r.id)}::text[],
    //             ${rooms.map(r => r.name)}::text[],
    //             ${rooms.map(r => r.numSingleBeds)}::int[],
    //             ${rooms.map(r => r.numDoubleBeds)}::int[],
    //             ${rooms.map(r => r.numSofaBeds)}::int[],
    //             ${rooms.map(r => r.size)}::int[],
    //             ${rooms.map(r => r.balcony)}::boolean[],
    //             ${rooms.map(r => r.airCondition)}::boolean[],
    //             ${rooms.map(r => r.fridge)}::boolean[],
    //             ${rooms.map(r => r.kitchen)}::boolean[],
    //             ${rooms.map(r => r.privateBathroom)}::boolean[],
    //             ${rooms.map(r => r.tv)}::boolean[],
    //             ${rooms.map(r => r.propertyId)}::text[],
    //             ${rooms.map(r => r.numRequiredAdults)}::int[],
    //             ${rooms.map(r => r.numOptionalPeople)}::int[],
    //             ${rooms.map(r => r.onlyOptionalChildren)}::boolean[]
    //         ) AS t(
    //             id, name, "numSingleBeds", "numDoubleBeds", "numSofaBeds",
    //             size, balcony, "airCondition", fridge, kitchen, "privateBathroom",
    //             tv, "propertyId", "numRequiredAdults", "numOptionalPeople",
    //             "onlyOptionalChildren"
    //         )
    //         ON CONFLICT (id) DO UPDATE SET
    //             name = EXCLUDED.name,
    //             "numSingleBeds" = EXCLUDED."numSingleBeds",
    //             "numDoubleBeds" = EXCLUDED."numDoubleBeds",
    //             "numSofaBeds" = EXCLUDED."numSofaBeds",
    //             size = EXCLUDED.size,
    //             balcony = EXCLUDED.balcony,
    //             "airCondition" = EXCLUDED."airCondition",
    //             fridge = EXCLUDED.fridge,
    //             kitchen = EXCLUDED.kitchen,
    //             "privateBathroom" = EXCLUDED."privateBathroom",
    //             tv = EXCLUDED.tv,
    //             "propertyId" = EXCLUDED."propertyId",
    //             "numRequiredAdults" = EXCLUDED."numRequiredAdults",
    //             "numOptionalPeople" = EXCLUDED."numOptionalPeople",
    //             "onlyOptionalChildren" = EXCLUDED."onlyOptionalChildren"
    //     `,
    //     // Batch upsert tours
    //     prisma.$queryRaw`
    //         INSERT INTO "Tour" (
    //             id, offer, "startDate", "numDays", transport, "mealPlan",
    //             "propertyId", discount
    //         )
    //         SELECT * FROM UNNEST(
    //             ${tours.map(t => t.id)}::text[],
    //             ${tours.map(t => t.offer)}::text[],
    //             ${tours.map(t => t.startDate)}::timestamp[],
    //             ${tours.map(t => t.numDays)}::int[],
    //             ${tours.map(t => t.transport)}::text[],
    //             ${tours.map(t => t.mealPlan)}::text[],
    //             ${tours.map(t => t.propertyId)}::text[],
    //             ${tours.map(t => t.discount)}::float[]
    //         ) AS t(
    //             id, offer, "startDate", "numDays", transport, "mealPlan",
    //             "propertyId", discount
    //         )
    //         ON CONFLICT (id) DO UPDATE SET
    //             offer = EXCLUDED.offer,
    //             "startDate" = EXCLUDED."startDate",
    //             "numDays" = EXCLUDED."numDays",
    //             transport = EXCLUDED.transport,
    //             "mealPlan" = EXCLUDED."mealPlan",
    //             "propertyId" = EXCLUDED."propertyId",
    //             discount = EXCLUDED.discount
    //     `,
    //     // Batch upsert images
    //     prisma.$queryRaw`
    //         INSERT INTO "Image" (
    //             id, "imageUrl", "propertyId"
    //         )
    //         SELECT * FROM UNNEST(
    //             ${images.map(i => i.id)}::text[],
    //             ${images.map(i => i.imageUrl)}::text[],
    //             ${images.map(i => i.propertyId)}::text[]
    //         ) AS t(
    //             id, "imageUrl", "propertyId"
    //         )
    //         ON CONFLICT (id) DO UPDATE SET
    //             "imageUrl" = EXCLUDED."imageUrl",
    //             "propertyId" = EXCLUDED."propertyId"
    //     `
    // ]);

    // return addedProperty;
    console.log(property, rooms, tours, images)
}
