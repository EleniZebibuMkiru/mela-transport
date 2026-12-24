import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, busTypes, schedules, users } from "@/db/schema";

export async function GET() {
  try {
    const [revenueRow] = await db
      .select({
        totalRevenue: sql<number>`coalesce(sum(${bookings.totalAmountEtb}), 0)`,
        totalBookings: sql<number>`count(${bookings.id})`,
      })
      .from(bookings)
      .where(eq(bookings.paymentStatus, "PAID"));

    const [busCountRow] = await db
      .select({ totalBuses: sql<number>`count(${schedules.id})` })
      .from(schedules);

    const allBusTypes = await db
      .select()
      .from(busTypes)
      .orderBy(desc(busTypes.id));

    const workers = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        stationOrBus: users.stationOrBus,
        active: users.active,
      })
      .from(users)
      .where(eq(users.role, "WORKER"))
      .orderBy(desc(users.id));

    return NextResponse.json({
      stats: {
        totalRevenue: Number(revenueRow?.totalRevenue ?? 0),
        totalBookings: Number(revenueRow?.totalBookings ?? 0),
        totalBuses: Number(busCountRow?.totalBuses ?? 0),
        totalWorkers: workers.length,
      },
      busTypes: allBusTypes,
      workers,
    });
  } catch (err) {
    console.error("Admin Overview Error:", err);
    return NextResponse.json(
      { error: "Unable to load admin overview." },
      { status: 500 }
    );
  }
}