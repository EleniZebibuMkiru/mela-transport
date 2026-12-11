import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const bookingCode = decodeURIComponent(code).trim().toUpperCase();

    if (!bookingCode) {
      return NextResponse.json(
        { error: "Booking code is required." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.bookingCode, bookingCode));

    if (!existing) {
      return NextResponse.json(
        { error: `No booking found for code ${bookingCode}.` },
        { status: 404 }
      );
    }

    if (existing.status === "BOARDED") {
      return NextResponse.json(
        {
          error: `Ticket ${bookingCode} has already been marked as BOARDED.`,
          booking: existing,
        },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(bookings)
      .set({ status: "BOARDED" })
      .where(and(eq(bookings.id, existing.id), ne(bookings.status, "BOARDED")))
      .returning();

    return NextResponse.json({ booking: updated }, { status: 200 });
  } catch (err) {
    console.error("Board booking error:", err);
    return NextResponse.json(
      { error: "Failed to update boarding status." },
      { status: 500 }
    );
  }
}