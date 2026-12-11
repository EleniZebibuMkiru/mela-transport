import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { routes, schedules } from "@/db/schema";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const routeId = Number(body.routeId);
    const busNumber = String(body.busNumber || "").trim().toUpperCase();
    const busOperator = String(body.busOperator || "").trim();
    const departureTimeRaw = String(body.departureTime || "").trim();
    const totalSeats = Number(body.totalSeats || 44);

    if (!routeId || !busNumber || !busOperator || !departureTimeRaw) {
      return NextResponse.json(
        { error: "Route, bus number, operator, and departure time are required." },
        { status: 400 }
      );
    }

    const departureDate = new Date(departureTimeRaw);
    if (Number.isNaN(departureDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid departure date/time." },
        { status: 400 }
      );
    }

    const [routeExists] = await db
      .select()
      .from(routes)
      .where(eq(routes.id, routeId));

    if (!routeExists) {
      return NextResponse.json({ error: "Selected route not found." }, { status: 404 });
    }

    const [created] = await db
      .insert(schedules)
      .values({
        routeId,
        busNumber,
        busOperator,
        departureTime: departureDate,
        totalSeats: totalSeats > 0 ? totalSeats : 44,
      })
      .returning();

    return NextResponse.json({ schedule: created }, { status: 201 });
  } catch (err) {
    console.error("Create schedule error:", err);
    return NextResponse.json(
      { error: "Failed to create bus schedule." },
      { status: 500 }
    );
  }
}