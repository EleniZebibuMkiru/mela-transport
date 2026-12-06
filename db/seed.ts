import "dotenv/config";
import { db } from "./index";
import { routes, schedules } from "./schema";

async function seed() {
  console.log("Seeding Mela Transport routes and schedules...");

  const existingRoutes = await db.select().from(routes);
  if (existingRoutes.length > 0) {
    console.log("Routes already exist. Skipping duplicate seed.");
    process.exit(0);
  }

  const insertedRoutes = await db
    .insert(routes)
    .values([
      {
        origin: "Addis Ababa",
        destination: "Arba Minch",
        distanceKm: 505,
        basePriceEtb: 1200,
      },
      {
        origin: "Arba Minch",
        destination: "Addis Ababa",
        distanceKm: 505,
        basePriceEtb: 1200,
      },
      {
        origin: "Addis Ababa",
        destination: "Hawassa",
        distanceKm: 275,
        basePriceEtb: 700,
      },
      {
        origin: "Addis Ababa",
        destination: "Bahir Dar",
        distanceKm: 565,
        basePriceEtb: 1350,
      },
    ])
    .returning();

  const now = Date.now();
  const hour = 60 * 60 * 1000;

  await db.insert(schedules).values(
    insertedRoutes.flatMap((route, idx) => [
      {
        routeId: route.id,
        busNumber: `ML-${101 + idx * 2}`,
        busOperator: "Mela Express",
        departureTime: new Date(now + (6 + idx * 2) * hour),
        totalSeats: 44,
      },
      {
        routeId: route.id,
        busNumber: `ML-${102 + idx * 2}`,
        busOperator: "Abay Gold Coach",
        departureTime: new Date(now + (14 + idx * 2) * hour),
        totalSeats: 44,
      },
    ])
  );

  console.log("Seed completed successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
