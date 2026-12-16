import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookedSeats, routes, schedules } from "@/db/schema";
import SeatPicker from "@/components/SeatPicker";

export const instant = false;

export default async function ScheduleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const scheduleId = Number(id);
  if (Number.isNaN(scheduleId)) notFound();

  const [schedule] = await db
    .select({
      scheduleId: schedules.id,
      busNumber: schedules.busNumber,
      busOperator: schedules.busOperator,
      departureTime: schedules.departureTime,
      totalSeats: schedules.totalSeats,
      origin: routes.origin,
      destination: routes.destination,
      distanceKm: routes.distanceKm,
      basePriceEtb: routes.basePriceEtb,
    })
    .from(schedules)
    .innerJoin(routes, eq(schedules.routeId, routes.id))
    .where(eq(schedules.id, scheduleId));

  if (!schedule) notFound();

  const taken = await db
    .select({ seatNumber: bookedSeats.seatNumber })
    .from(bookedSeats)
    .where(eq(bookedSeats.scheduleId, scheduleId));

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/"
        className="mb-6 inline-block text-sm font-medium text-emerald-700 hover:underline"
      >
        ← Back to Schedules
      </Link>

      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
              {schedule.busNumber} • {schedule.busOperator}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {schedule.origin} → {schedule.destination}
            </h1>
            <p className="text-sm text-slate-600">
              Departure: {new Date(schedule.departureTime).toLocaleString()} •{" "}
              {schedule.distanceKm} km
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500">Price per seat</p>
            <p className="text-2xl font-bold text-emerald-700">
              {schedule.basePriceEtb.toLocaleString()} ETB
            </p>
          </div>
        </div>
      </div>

      <SeatPicker
        scheduleId={schedule.scheduleId}
        totalSeats={schedule.totalSeats}
        pricePerSeatEtb={schedule.basePriceEtb}
        occupiedSeats={taken.map((t) => t.seatNumber)}
      />
    </main>
  );
}