import Link from "next/link";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { routes, schedules } from "@/db/schema";

export const instant = false;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string; destination?: string }>;
}) {
  const { origin = "", destination = "" } = await searchParams;

  const allRoutes = await db.select().from(routes).orderBy(asc(routes.id));
  const origins = Array.from(new Set(allRoutes.map((r) => r.origin)));
  const destinations = Array.from(new Set(allRoutes.map((r) => r.destination)));

  const conditions = [];
  if (origin) conditions.push(eq(routes.origin, origin));
  if (destination) conditions.push(eq(routes.destination, destination));

  const rows = await db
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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(schedules.departureTime));

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
          Mela Transport
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Inter-City Bus Booking
        </h1>
        <p className="text-slate-600">
          Search departures across Ethiopia and reserve seats with instant QR boarding passes.
        </p>
      </div>

      {/* Route Search Filter */}
      <form
        method="GET"
        className="mb-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Origin
          </label>
          <select
            name="origin"
            defaultValue={origin}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">All Origins</option>
            {origins.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Destination
          </label>
          <select
            name="destination"
            defaultValue={destination}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">All Destinations</option>
            {destinations.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Search Buses
          </button>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* Schedule Cards */}
      <div className="space-y-4">
        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
            No bus schedules match your filter.
          </div>
        ) : (
          rows.map((item) => (
            <div
              key={item.scheduleId}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
                    {item.busNumber}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {item.busOperator}
                  </span>
                </div>
                <p className="text-lg font-bold text-slate-900">
                  {item.origin} → {item.destination}
                </p>
                <p className="text-sm text-slate-600">
                  Departure: {new Date(item.departureTime).toLocaleString()} •{" "}
                  {item.distanceKm} km • {item.totalSeats} seats
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p className="text-xl font-bold text-emerald-700">
                  {item.basePriceEtb.toLocaleString()} ETB
                </p>
                <Link
                  href={`/schedules/${item.scheduleId}`}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Select Seats
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}