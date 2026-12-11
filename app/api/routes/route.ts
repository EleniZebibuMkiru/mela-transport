import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { routes } from "@/db/schema";

export async function GET() {
  try {
    const allRoutes = await db.select().from(routes).orderBy(asc(routes.id));
    return NextResponse.json(allRoutes, { status: 200 });
  } catch (err) {
    console.error("Fetch routes error:", err);
    return NextResponse.json({ error: "Failed to load routes." }, { status: 500 });
  }
}