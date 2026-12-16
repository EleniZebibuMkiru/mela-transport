import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import QRCode from "qrcode";
import { db } from "@/db";
import {
  bookedSeats,
  bookings,
  busTypes,
  routes,
  schedules,
} from "@/db/schema";

export const instant = false;

export default async function TicketRistPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = code.trim().toUpperCase();

  const [row] = await db
    .select({
      id: bookings.id,
      bookingCode: bookings.bookingCode,
      ristNumber: bookings.ristNumber,
      passengerName: bookings.passengerName,
      passengerPhone: bookings.passengerPhone,
      paymentMethod: bookings.paymentMethod,
      paymentRef: bookings.paymentRef,
      paymentStatus: bookings.paymentStatus,
      totalAmountEtb: bookings.totalAmountEtb,
      status: bookings.status,
      createdAt: bookings.createdAt,
      busNumber: schedules.busNumber,
      busOperator: schedules.busOperator,
      departureTime: schedules.departureTime,
      busTypeName: busTypes.name,
      origin: routes.origin,
      destination: routes.destination,
    })
    .from(bookings)
    .innerJoin(schedules, eq(bookings.scheduleId, schedules.id))
    .innerJoin(routes, eq(schedules.routeId, routes.id))
    .leftJoin(busTypes, eq(schedules.busTypeId, busTypes.id))
    .where(eq(bookings.bookingCode, normalizedCode));

  if (!row) {
    notFound();
  }

  const seats = await db
    .select({ seatNumber: bookedSeats.seatNumber })
    .from(bookedSeats)
    .where(eq(bookedSeats.bookingId, row.id))
    .orderBy(asc(bookedSeats.seatNumber));

  const seatList = seats.map((s) => s.seatNumber);

  const qrPayload = JSON.stringify({
    ristNumber: row.ristNumber,
    bookingCode: row.bookingCode,
    passengerName: row.passengerName,
    seats: seatList,
    paymentStatus: row.paymentStatus,
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 180,
    margin: 1,
  });

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-emerald-950 px-6 py-4 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
              Mela Transport • Official Traveling Rist
            </p>
            <h1 className="mt-0.5 text-xl font-bold">
              Rist No: {row.ristNumber}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200">
              {row.paymentStatus}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {row.status}
            </span>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-12">
          <div className="space-y-3 text-sm sm:col-span-8">
            <div>
              <span className="text-xs text-slate-500">Passenger Full Name</span>
              <p className="text-base font-bold text-slate-900">
                {row.passengerName}
              </p>
              <p className="text-xs text-slate-600">{row.passengerPhone}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div>
                <span className="text-xs text-slate-500">Route</span>
                <p className="font-semibold text-slate-900">
                  {row.origin} → {row.destination}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Seat No(s)</span>
                <p className="font-bold text-emerald-700">
                  {seatList.length > 0 ? seatList.join(", ") : "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Bus & Type</span>
                <p className="font-semibold text-slate-900">
                  {row.busNumber} ({row.busTypeName || row.busOperator})
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Departure</span>
                <p className="font-semibold text-slate-900">
                  {new Date(row.departureTime).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div>
                <span className="text-xs text-slate-500">Payment Method</span>
                <p className="font-semibold text-slate-900">
                  {row.paymentMethod} ({row.paymentRef})
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Amount Paid</span>
                <p className="font-bold text-slate-900">
                  {row.totalAmountEtb.toLocaleString()} ETB
                </p>
              </div>
            </div>

            <p className="pt-1 font-mono text-xs text-slate-500">
              Booking Ref: {row.bookingCode}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-4">
            <img
              src={qrDataUrl}
              alt={`QR code for Traveling Rist ${row.ristNumber}`}
              className="h-36 w-36 rounded-lg bg-white p-1.5"
            />
            <span className="mt-2 text-[11px] font-medium text-slate-500">
              Show at bus boarding
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5 text-xs">
          <Link href="/" className="font-semibold text-slate-700 hover:underline">
            ← Book Another Trip
          </Link>
          <Link
            href="/my-tickets"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Find My Tickets →
          </Link>
        </div>
      </div>
    </main>
  );
}