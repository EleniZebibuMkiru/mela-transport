import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { busTypes } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const defaultSeats = Number(body.defaultSeats);

    if (!name) {
      return NextResponse.json(
        { error: "Bus type name is required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(defaultSeats) || defaultSeats < 10 || defaultSeats > 100) {
      return NextResponse.json(
        { error: "Default seats must be a whole number between 10 and 100." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(busTypes)
      .values({
        name,
        defaultSeats,
      })
      .returning();

    return NextResponse.json({ busType: created }, { status: 201 });
  } catch (err: unknown) {
    const pgCode =
      (err as { code?: string; cause?: { code?: string } })?.code ||
      (err as { code?: string; cause?: { code?: string } })?.cause?.code;

    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "A bus type with that name already exists." },
        { status: 409 }
      );
    }

    console.error("Create Bus Type Error:", err);
    return NextResponse.json(
      { error: "Unable to create bus type." },
      { status: 500 }
    );
  }
}