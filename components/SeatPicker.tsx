"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface SeatPickerProps {
  scheduleId: number;
  totalSeats: number;
  pricePerSeat: number;
  takenSeats: number[];
}

export default function SeatPicker({
  scheduleId,
  totalSeats,
  pricePerSeat,
  takenSeats,
}: SeatPickerProps) {
  const router = useRouter();
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [passengerName, setPassengerName] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const takenSet = new Set(takenSeats);

  function toggleSeat(seatNumber: number) {
    if (takenSet.has(seatNumber)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber].sort((a, b) => a - b)
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (selectedSeats.length === 0) {
      setError("Please select at least one seat.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduleId,
          seatNumbers: selectedSeats,
          passengerName,
          passengerPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to reserve seats.");
        setLoading(false);
        return;
      }

      router.push(`/tickets/${data.bookingCode}`);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  // Build rows of 4 seats (2 left + aisle + 2 right)
  const rows: number[][] = [];
  for (let i = 1; i <= totalSeats; i += 4) {
    rows.push([i, i + 1, i + 2, i + 3].filter((n) => n <= totalSeats));
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      {/* Left: Visual 2+2 Coach Seat Layout */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Choose Your Seats</h2>
          <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            Driver Front ↑
          </span>
        </div>

        {/* Legend */}
        <div className="mb-6 flex flex-wrap gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded border border-slate-300 bg-white" />
            Available
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded bg-emerald-600" />
            Selected
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded bg-slate-300" />
            Booked
          </div>
        </div>

        {/* Seat Grid */}
        <div className="mx-auto max-w-xs space-y-2.5 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-5 items-center gap-2">
              {row.slice(0, 2).map((seat) => {
                const isTaken = takenSet.has(seat);
                const isSelected = selectedSeats.includes(seat);
                return (
                  <button
                    key={seat}
                    type="button"
                    disabled={isTaken}
                    onClick={() => toggleSeat(seat)}
                    className={`h-10 rounded-lg text-sm font-semibold transition ${
                      isTaken
                        ? "cursor-not-allowed bg-slate-300 text-slate-500"
                        : isSelected
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "border border-slate-300 bg-white text-slate-800 hover:border-emerald-600"
                    }`}
                  >
                    {seat}
                  </button>
                );
              })}

              {/* Center Aisle */}
              <div className="text-center text-xs text-slate-400">│</div>

              {row.slice(2, 4).map((seat) => {
                const isTaken = takenSet.has(seat);
                const isSelected = selectedSeats.includes(seat);
                return (
                  <button
                    key={seat}
                    type="button"
                    disabled={isTaken}
                    onClick={() => toggleSeat(seat)}
                    className={`h-10 rounded-lg text-sm font-semibold transition ${
                      isTaken
                        ? "cursor-not-allowed bg-slate-300 text-slate-500"
                        : isSelected
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "border border-slate-300 bg-white text-slate-800 hover:border-emerald-600"
                    }`}
                  >
                    {seat}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Right: Passenger Checkout Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Passenger Details</h2>

          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <p className="text-slate-600">
              Selected Seats:{" "}
              <span className="font-bold text-slate-900">
                {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
              </span>
            </p>
            <p className="mt-1 text-slate-600">
              Total Fare:{" "}
              <span className="text-lg font-bold text-emerald-700">
                {(selectedSeats.length * pricePerSeat).toLocaleString()} ETB
              </span>
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Abebe Kebede"
              value={passengerName}
              onChange={(e) => setPassengerName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Phone Number
            </label>
            <input
              type="tel"
              required
              placeholder="e.g. 0911223344"
              value={passengerPhone}
              onChange={(e) => setPassengerPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || selectedSeats.length === 0}
          className="mt-6 w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Reserving Seats..." : "Confirm & Generate QR Ticket"}
        </button>
      </form>
    </div>
  );
}