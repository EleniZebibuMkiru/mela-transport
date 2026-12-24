import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const stationOrBus = String(body.stationOrBus ?? "").trim();

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { error: "Full name, email, and phone are required." },
        { status: 400 }
      );
    }

    const [worker] = await db
      .insert(users)
      .values({
        fullName,
        email,
        phone,
        stationOrBus: stationOrBus || "Main Station",
        role: "WORKER",
        active: true,
      })
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phone: users.phone,
        stationOrBus: users.stationOrBus,
        active: users.active,
      });

    return NextResponse.json({ worker }, { status: 201 });
  } catch (err: unknown) {
    const pgCode =
      (err as { code?: string; cause?: { code?: string } })?.code ||
      (err as { code?: string; cause?: { code?: string } })?.cause?.code;

    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "A user with that email already exists." },
        { status: 409 }
      );
    }

    console.error("Create Worker Error:", err);
    return NextResponse.json(
      { error: "Unable to create worker account." },
      { status: 500 }
    );
  }
}