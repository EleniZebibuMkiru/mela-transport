import { NextRequest, NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { bookedSeats, bookings, schedules } from "@/db/schema";

const ALLOWED_PAYMENT_METHODS = [
  "TELEBIRR",
  "CHAPA",
  "CBE",
  "OTHER_BANK",
] as const;

function makeCode(prefix: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const scheduleId = Number(body.scheduleId);
    const passengerName = String(body.passengerName ?? "").trim();
    const passengerPhone = String(body.passengerPhone ?? "").trim();
    const paymentMethod = String(body.paymentMethod ?? "")
      .trim()
      .toUpperCase();
    const paymentRef = String(body.paymentRef ?? "").trim();
    const seatNumbers: number[] = Array.isArray(body.seatNumbers)
      ? Array.from(
          new Set(
            body.seatNumbers
              .map((n: unknown) => Number(n))
              .filter(
                (n: number): n is number =>
                  Number.isInteger(n) && n > 0
              )
          )
        )
      : [];

    if (!Number.isInteger(scheduleId) || scheduleId <= 0) {
      return NextResponse.json(
        { error: "Valid scheduleId is required." },
        { status: 400 }
      );
    }

    if (!passengerName || !passengerPhone) {
      return NextResponse.json(
        { error: "Passenger full name and phone number are required." },
        { status: 400 }
      );
    }

    if (
      !ALLOWED_PAYMENT_METHODS.includes(
        paymentMethod as (typeof ALLOWED_PAYMENT_METHODS)[number]
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Select a valid payment method: TELEBIRR, CHAPA, CBE, or OTHER_BANK.",
        },
        { status: 400 }
      );
    }

    if (paymentRef.length < 4) {
      return NextResponse.json(
        {
          error:
            "Enter a valid payment or transaction reference (at least 4 characters).",
        },
        { status: 400 }
      );
    }

    if (seatNumbers.length === 0) {
      return NextResponse.json(
        { error: "Select at least one available seat." },
        { status: 400 }
      );
    }

    const [schedule] = await db
      .select()
      .from(schedules)
      .where(eq(schedules.id, scheduleId));

    if (!schedule) {
      return NextResponse.json(
        { error: "Bus schedule not found." },
        { status: 404 }
      );
    }

    const outOfRange = seatNumbers.filter((s) => s > schedule.totalSeats);
    if (outOfRange.length > 0) {
      return NextResponse.json(
        {
          error: `Seat(s) ${outOfRange.join(", ")} exceed bus capacity (${schedule.totalSeats}).`,
        },
        { status: 400 }
      );
    }

    const existingSeats = await db
      .select({ seatNumber: bookedSeats.seatNumber })
      .from(bookedSeats)
      .where(
        and(
          eq(bookedSeats.scheduleId, scheduleId),
          inArray(bookedSeats.seatNumber, seatNumbers)
        )
      );

    if (existingSeats.length > 0) {
      return NextResponse.json(
        {
          error: `Seat(s) ${existingSeats.map((s) => s.seatNumber).join(", ")} are already booked.`,
        },
        { status: 409 }
      );
    }

    const totalAmountEtb =
      seatNumbers.length * Number(body.pricePerSeatEtb || 0);
    const finalAmount =
      totalAmountEtb > 0 ? totalAmountEtb : seatNumbers.length * 500;

    const bookingCode = makeCode("MELA");
    const ristNumber = `RIST-${new Date().getFullYear()}-${makeCode("TX").replace("TX-", "")}`;

    const created = await db.transaction(async (tx) => {
      const [booking] = await tx
        .insert(bookings)
        .values({
          bookingCode,
          ristNumber,
          scheduleId,
          passengerName,
          passengerPhone,
          paymentMethod,
          paymentRef,
          paymentStatus: "PAID",
          totalAmountEtb: finalAmount,
          status: "CONFIRMED",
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

    return NextResponse.json(
      {
        bookingCode: created.bookingCode,
        ristNumber: created.ristNumber,
        paymentStatus: created.paymentStatus,
        paymentMethod: created.paymentMethod,
        seatNumbers,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const pgCode =
      (err as { code?: string; cause?: { code?: string } })?.code ||
      (err as { code?: string; cause?: { code?: string } })?.cause?.code;

    if (pgCode === "23505") {
      return NextResponse.json(
        {
          error:
            "One of those seats was just taken by another passenger. Choose another seat.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to complete payment and booking. Try again." },
      { status: 500 }
    );
  }
}