import { Suspense } from "react";
import Link from "next/link";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { bookings, routes, schedules } from "@/db/schema";

async function TicketResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();

  const results = query
    ? await db
        .select({
          bookingCode: bookings.bookingCode,
          passengerName: bookings.passengerName,
          passengerPhone: bookings.passengerPhone,
          totalAmountEtb: bookings.totalAmountEtb,
          status: bookings.status,
          busNumber: schedules.busNumber,
          departureTime: schedules.departureTime,
          origin: routes.origin,
          destination: routes.destination,
        })
        .from(bookings)
        .innerJoin(schedules, eq(bookings.scheduleId, schedules.id))
        .innerJoin(routes, eq(schedules.routeId, routes.id))
        .where(
          or(
            eq(bookings.bookingCode, query.toUpperCase()),
            eq(bookings.passengerPhone, query)
          )
        )
        .orderBy(desc(bookings.createdAt))
    : [];

  return (
    <>
      <form
        method="GET"
        className="mb-8 flex gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <input
          type="text"
          name="q"
          defaultValue={query}
          required
          placeholder="Phone number or MELA-XXXXXX code"
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
        />
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Find Ticket
        </button>
      </form>

      {query && results.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          No bookings found for &ldquo;{query}&rdquo;.
        </div>
      )}

      <div className="space-y-4">
        {results.map((item) => (
          <div
            key={item.bookingCode}
            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {item.bookingCode}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {item.status}
                </span>
              </div>
              <p className="font-bold text-slate-900">
                {item.origin} → {item.destination} ({item.busNumber})
              </p>
              <p className="text-xs text-slate-600">
                {item.passengerName} •{" "}
                {new Date(item.departureTime).toLocaleString()} •{" "}
                {item.totalAmountEtb.toLocaleString()} ETB
              </p>
            </div>

            <Link
              href={`/tickets/${item.bookingCode}`}
              className="rounded-lg bg-slate-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-slate-800"
            >
              Open QR Pass
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}

export default function MyTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Passenger Self-Service
        </span>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Find Your QR Boarding Pass
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your phone number (e.g. 0911223344) or booking code (e.g. MELA-8X4K2P).
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading ticket lookup...
          </div>
        }
      >
        <TicketResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}