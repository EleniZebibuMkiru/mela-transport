"use client";

import { useEffect, useState } from "react";

type Stats = {
  totalRevenue: number;
  totalBookings: number;
  totalBuses: number;
  totalWorkers: number;
};

type BusType = {
  id: number;
  name: string;
  defaultSeats: number;
};

type Worker = {
  id: number;
  fullName: string | null;
  email: string;
  phone: string | null;
  stationOrBus: string | null;
  active: boolean;
};

export default function AdminControlCenterPage() {
  const [stats, setStats] = useState<Stats>({
    totalRevenue: 0,
    totalBookings: 0,
    totalBuses: 0,
    totalWorkers: 0,
  });
  const [busTypes, setBusTypes] = useState<BusType[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);

  const [busTypeName, setBusTypeName] = useState("");
  const [defaultSeats, setDefaultSeats] = useState("45");
  const [busMsg, setBusMsg] = useState<string | null>(null);

  const [workerName, setWorkerName] = useState("");
  const [workerEmail, setWorkerEmail] = useState("");
  const [workerPhone, setWorkerPhone] = useState("");
  const [workerStation, setWorkerStation] = useState("");
  const [workerMsg, setWorkerMsg] = useState<string | null>(null);

  async function loadOverview() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      const data = await res.json();
      if (res.ok) {
        setStats(data.stats);
        setBusTypes(data.busTypes ?? []);
        setWorkers(data.workers ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function handleAddBusType(e: React.FormEvent) {
    e.preventDefault();
    setBusMsg(null);

    const res = await fetch("/api/admin/bus-types", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: busTypeName,
        defaultSeats: Number(defaultSeats),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setBusMsg(data.error || "Failed to add bus type.");
      return;
    }

    setBusTypeName("");
    setDefaultSeats("45");
    setBusMsg(`Added "${data.busType.name}" (${data.busType.defaultSeats} seats).`);
    loadOverview();
  }

  async function handleAddWorker(e: React.FormEvent) {
    e.preventDefault();
    setWorkerMsg(null);

    const res = await fetch("/api/admin/workers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: workerName,
        email: workerEmail,
        phone: workerPhone,
        stationOrBus: workerStation,
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setWorkerMsg(data.error || "Failed to create worker.");
      return;
    }

    setWorkerName("");
    setWorkerEmail("");
    setWorkerPhone("");
    setWorkerStation("");
    setWorkerMsg(`Added worker "${data.worker.fullName}".`);
    loadOverview();
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Admin Control Center
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Mela Transport Management
          </h1>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Refresh Data
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Paid Revenue</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {loading ? "..." : `${stats.totalRevenue.toLocaleString()} ETB`}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Paid Bookings</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? "..." : stats.totalBookings}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Scheduled Buses</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? "..." : stats.totalBuses}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Active Workers</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? "..." : stats.totalWorkers}
          </p>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Bus Types Management */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Bus Types & Seat Capacities
          </h2>
          <form onSubmit={handleAddBusType} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={busTypeName}
                onChange={(e) => setBusTypeName(e.target.value)}
                placeholder="e.g. Selam Bus Luxury"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 sm:col-span-2"
              />
              <input
                type="number"
                required
                min={10}
                max={100}
                value={defaultSeats}
                onChange={(e) => setDefaultSeats(e.target.value)}
                placeholder="Seats"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Add Bus Type
            </button>
            {busMsg && (
              <p className="text-xs font-medium text-emerald-700">{busMsg}</p>
            )}
          </form>

          <ul className="mt-5 divide-y divide-slate-100 text-sm">
            {busTypes.length === 0 ? (
              <li className="py-3 text-slate-500">No bus types added yet.</li>
            ) : (
              busTypes.map((bt) => (
                <li
                  key={bt.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="font-semibold text-slate-900">{bt.name}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {bt.defaultSeats} seats
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>

        {/* Worker Management */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Worker Accounts
          </h2>
          <form onSubmit={handleAddWorker} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={workerName}
                onChange={(e) => setWorkerName(e.target.value)}
                placeholder="Full Name"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              <input
                type="email"
                required
                value={workerEmail}
                onChange={(e) => setWorkerEmail(e.target.value)}
                placeholder="Email"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              <input
                type="tel"
                required
                value={workerPhone}
                onChange={(e) => setWorkerPhone(e.target.value)}
                placeholder="Phone (e.g. 0911...)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              <input
                type="text"
                value={workerStation}
                onChange={(e) => setWorkerStation(e.target.value)}
                placeholder="Station or Bus No"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Create Worker Account
            </button>
            {workerMsg && (
              <p className="text-xs font-medium text-emerald-700">{workerMsg}</p>
            )}
          </form>

          <ul className="mt-5 divide-y divide-slate-100 text-sm">
            {workers.length === 0 ? (
              <li className="py-3 text-slate-500">No workers added yet.</li>
            ) : (
              workers.map((w) => (
                <li
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {w.fullName || w.email}
                    </p>
                    <p className="text-xs text-slate-500">
                      {w.email} • {w.phone || "No phone"}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    {w.stationOrBus || "Main Station"}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}