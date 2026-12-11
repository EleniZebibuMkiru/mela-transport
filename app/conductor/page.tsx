"use client";

import { useState } from "react";
import Link from "next/link";

interface BoardingResult {
  bookingCode: string;
  passengerName: string;
  passengerPhone: string;
  totalAmountEtb: number;
  status: string;
}

export default function ConductorPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<BoardingResult | null>(null);

  async function handleVerifyAndBoard(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setBooking(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setError("Enter a booking code such as MELA-A1B2C3.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/bookings/${encodeURIComponent(cleanCode)}/board`,
        { method: "PATCH" }
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to verify ticket.");
        if (data.booking) setBooking(data.booking);
        setLoading(false);
        return;
      }

      setBooking(data.booking);
      setMessage(`Passenger boarded: ${data.booking.bookingCode}`);
      setCode("");
    } catch {
      setError("Network error while checking ticket.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Schedules
        </Link>
        <Link
          href="/admin"
          className="text-sm font-medium text-slate-600 hover:underline"
        >
          Admin Console →
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Conductor Gate Check-In
        </span>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Verify & Board Passenger Ticket
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter the booking code from the passenger&apos;s QR boarding pass to
          mark it as <span className="font-semibold">BOARDED</span>.
        </p>

        <form onSubmit={handleVerifyAndBoard} className="mt-6 flex gap-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. MELA-8X4K2P"
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {loading ? "Checking..." : "Mark Boarded"}
          </button>
        </form>

        {message && (
          <div className="mt-4 rounded-lg bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3.5 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {booking && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-slate-900">
                {booking.bookingCode}
              </span>
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                {booking.status}
              </span>
            </div>
            <p className="mt-2 font-semibold text-slate-900">
              {booking.passengerName} ({booking.passengerPhone})
            </p>
            <p className="mt-1 text-slate-600">
              Fare: {booking.totalAmountEtb.toLocaleString()} ETB
            </p>
          </div>
        )}
      </div>
    </main>
  );
}