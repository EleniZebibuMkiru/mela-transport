"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface RouteOption {
  id: number;
  origin: string;
  destination: string;
  basePriceEtb: number;
}

export default function AdminPage() {
  const [routeList, setRouteList] = useState<RouteOption[]>([]);
  const [routeId, setRouteId] = useState("");
  const [busNumber, setBusNumber] = useState("");
  const [busOperator, setBusOperator] = useState("Mela Express");
  const [departureTime, setDepartureTime] = useState("");
  const [totalSeats, setTotalSeats] = useState(44);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/routes")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setRouteList(data);
          if (data[0]) setRouteId(String(data[0].id));
        }
      })
      .catch(() => {});
  }, []);

  async function handleAddSchedule(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId: Number(routeId),
          busNumber,
          busOperator,
          departureTime,
          totalSeats: Number(totalSeats),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not create schedule.");
        setLoading(false);
        return;
      }

      setStatusMsg(
        `Created schedule ${data.schedule.busNumber} (${data.schedule.busOperator}).`
      );
      setBusNumber("");
      setDepartureTime("");
    } catch {
      setErrorMsg("Network error while creating schedule.");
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
          href="/conductor"
          className="text-sm font-medium text-slate-600 hover:underline"
        >
          Conductor Check-In →
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Operations Console
        </span>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Add New Bus Schedule
        </h1>

        <form onSubmit={handleAddSchedule} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Route
            </label>
            <select
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {routeList.length === 0 ? (
                <option value="1">Route #1 (Default)</option>
              ) : (
                routeList.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.origin} → {r.destination} ({r.basePriceEtb} ETB)
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Bus Number
              </label>
              <input
                type="text"
                required
                placeholder="e.g. ML-201"
                value={busNumber}
                onChange={(e) => setBusNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Operator
              </label>
              <input
                type="text"
                required
                value={busOperator}
                onChange={(e) => setBusOperator(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Departure Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Total Seats
              </label>
              <input
                type="number"
                min={12}
                max={64}
                required
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          {statusMsg && (
            <p className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              {statusMsg}
            </p>
          )}

          {errorMsg && (
            <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Saving Schedule..." : "Publish Bus Schedule"}
          </button>
        </form>
      </div>
    </main>
  );
}