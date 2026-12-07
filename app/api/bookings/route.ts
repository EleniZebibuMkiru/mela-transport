import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookedSeats, bookings, routes, schedules } from "@/db/schema";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const scheduleId = Number(body.scheduleId);
    const seatNumbers: number[] = Array.isArray(body.seatNumbers)
      ? body.seatNumbers.map(Number)
      : [];
    const passengerName = String(body.passengerName || "").trim();
    const passengerPhone = String(body.passengerPhone || "").trim();

    if (!scheduleId || seatNumbers.length === 0 || !passengerName || !passengerPhone) {
      return NextResponse.json(
        { error: "Please select seats and enter your full name and phone number." },
        { status: 400 }
      );
    }

    const [schedule] = await db
      .select({
        id: schedules.id,
        basePriceEtb: routes.basePriceEtb,
      })
      .from(schedules)
      .innerJoin(routes, eq(schedules.routeId, routes.id))
      .where(eq(schedules.id, scheduleId));

    if (!schedule) {
      return NextResponse.json({ error: "Schedule not found." }, { status: 404 });
    }

    const bookingCode = `MELA-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const totalAmountEtb = schedule.basePriceEtb * seatNumbers.length;
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    // Atomic transaction: unique_schedule_seat blocks double-booking automatically
    const created = await db.transaction(async (tx) => {
      const [booking] = await tx
        .insert(bookings)
        .values({
          bookingCode,
          scheduleId,
          passengerName,
          passengerPhone,
          totalAmountEtb,
          status: "CONFIRMED",
          expiresAt,
        })
        .returning();

      await tx.insert(bookedSeats).values(
        seatNumbers.map((seatNumber) => ({
          scheduleId,
          bookingId: booking.id,
          seatNumber,
        }))
      );

      return booking;
    });

    return NextResponse.json({ bookingCode: created.bookingCode }, { status: 201 });
  } catch (err: unknown) {
    const pgCode =
      (err as { code?: string; cause?: { code?: string } })?.code ||
      (err as { cause?: { code?: string } })?.cause?.code;

    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "One or more selected seats were just booked by another passenger. Refresh and choose another seat." },
        { status: 409 }
      );
    }

    console.error("Booking API error:", err);
    return NextResponse.json(
      { error: "Failed to complete reservation." },
      { status: 500 }
    );
  }
}