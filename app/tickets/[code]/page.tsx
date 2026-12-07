import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bookedSeats, bookings, routes, schedules } from "@/db/schema";

export const instant = false;

export default async function TicketPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const bookingCode = decodeURIComponent(code).toUpperCase();

  const [ticket] = await db
    .select({
      bookingId: bookings.id,
      bookingCode: bookings.bookingCode,
      passengerName: bookings.passengerName,
      passengerPhone: bookings.passengerPhone,
      totalAmountEtb: bookings.totalAmountEtb,
      status: bookings.status,
      busNumber: schedules.busNumber,
      busOperator: schedules.busOperator,
      departureTime: schedules.departureTime,
      origin: routes.origin,
      destination: routes.destination,
    })
    .from(bookings)
    .innerJoin(schedules, eq(bookings.scheduleId, schedules.id))
    .innerJoin(routes, eq(schedules.routeId, routes.id))
    .where(eq(bookings.bookingCode, bookingCode));

  if (!ticket) notFound();

  const seats = await db
    .select({ seatNumber: bookedSeats.seatNumber })
    .from(bookedSeats)
    .where(eq(bookedSeats.bookingId, ticket.bookingId))
    .orderBy(asc(bookedSeats.seatNumber));

  const qrPayload = JSON.stringify({
    code: ticket.bookingCode,
    passenger: ticket.passengerName,
    bus: ticket.busNumber,
    seats: seats.map((s) => s.seatNumber),
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 220,
    margin: 2,
  });

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Link
        href="/"
        className="mb-6 inline-block text-sm font-medium text-emerald-700 hover:underline"
      >
        ← Back to Home
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
        <div className="bg-emerald-700 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
              Mela Transport Boarding Pass
            </span>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
              {ticket.status}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold">
            {ticket.origin} → {ticket.destination}
          </h1>
          <p className="text-sm text-emerald-100">
            {ticket.busOperator} ({ticket.busNumber})
          </p>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <img
              src={qrDataUrl}
              alt={`QR Code for ${ticket.bookingCode}`}
              className="h-48 w-48"
            />
            <p className="mt-2 font-mono text-base font-bold tracking-wider text-slate-900">
              {ticket.bookingCode}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500">Passenger</p>
              <p className="font-semibold text-slate-900">{ticket.passengerName}</p>
            </div>
            <div>
              <p className="text-slate-500">Phone</p>
              <p className="font-semibold text-slate-900">{ticket.passengerPhone}</p>
            </div>
            <div>
              <p className="text-slate-500">Seat Numbers</p>
              <p className="font-bold text-emerald-700">
                {seats.map((s) => `#${s.seatNumber}`).join(", ")}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Total Paid</p>
              <p className="font-semibold text-slate-900">
                {ticket.totalAmountEtb.toLocaleString()} ETB
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-slate-500">Departure Time</p>
              <p className="font-semibold text-slate-900">
                {new Date(ticket.departureTime).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}