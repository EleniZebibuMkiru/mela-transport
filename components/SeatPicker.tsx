"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PaymentOption = {
  id: "TELEBIRR" | "CHAPA" | "CBE" | "OTHER_BANK";
  label: string;
  hint: string;
};

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: "TELEBIRR",
    label: "Telebirr",
    hint: "Pay via Telebirr mini-app / USSD and enter transaction ID",
  },
  {
    id: "CHAPA",
    label: "Chapa",
    hint: "Pay via Chapa checkout and enter reference code",
  },
  {
    id: "CBE",
    label: "Commercial Bank of Ethiopia (CBE)",
    hint: "CBE Birr / Mobile Banking transfer reference",
  },
  {
    id: "OTHER_BANK",
    label: "Other Bank System",
    hint: "Awash, Dashen, Abyssinia, Cooperative Bank, etc.",
  },
];

export default function SeatPicker({
  scheduleId,
  totalSeats,
  occupiedSeats,
  pricePerSeatEtb,
}: {
  scheduleId: number;
  totalSeats: number;
  occupiedSeats: number[];
  pricePerSeatEtb: number;
}) {
  const router = useRouter();
  const occupiedSet = new Set(occupiedSeats);

  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [passengerName, setPassengerName] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentOption["id"]>("TELEBIRR");
  const [paymentRef, setPaymentRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalAmount = selectedSeats.length * pricePerSeatEtb;

  function toggleSeat(seat: number) {
    if (occupiedSet.has(seat)) return;
    setError(null);
    setSelectedSeats((prev) =>
      prev.includes(seat)
        ? prev.filter((s) => s !== seat)
        : [...prev, seat].sort((a, b) => a - b)
    );
  }

  async function handleConfirmAndPay(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (selectedSeats.length === 0) {
      setError("Select at least one available seat first.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduleId,
          passengerName,
          passengerPhone,
          paymentMethod,
          paymentRef,
          seatNumbers: selectedSeats,
          pricePerSeatEtb,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Payment verification failed.");
        setSubmitting(false);
        return;
      }

      router.push(`/tickets/${data.bookingCode}`);
    } catch {
      setError("Network error while processing payment.");
      setSubmitting(false);
    }
  }

  const seats = Array.from({ length: totalSeats }, (_, i) => i + 1);
  const activePayment = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Select Available Seat(s)
          </h2>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-white" />
              Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-emerald-600" />
              Selected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-slate-200" />
              Booked
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
          {seats.map((seat) => {
            const isOccupied = occupiedSet.has(seat);
            const isSelected = selectedSeats.includes(seat);

            return (
              <button
                key={seat}
                type="button"
                disabled={isOccupied}
                onClick={() => toggleSeat(seat)}
                className={
                  isOccupied
                    ? "cursor-not-allowed rounded-lg bg-slate-200 py-2.5 text-xs font-semibold text-slate-400"
                    : isSelected
                      ? "rounded-lg bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm"
                      : "rounded-lg border border-slate-300 bg-white py-2.5 text-xs font-semibold text-slate-800 hover:border-emerald-600"
                }
              >
                #{seat}
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleConfirmAndPay}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
      >
        <h2 className="text-base font-bold text-slate-900">
          Passenger Details & Payment
        </h2>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Passenger Full Name
          </label>
          <input
            type="text"
            required
            value={passengerName}
            onChange={(e) => setPassengerName(e.target.value)}
            placeholder="e.g. Eleni Zebibu"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Phone Number
          </label>
          <input
            type="tel"
            required
            value={passengerPhone}
            onChange={(e) => setPassengerPhone(e.target.value)}
            placeholder="e.g. 0911223344"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Choose Payment Method
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setPaymentMethod(option.id)}
                className={
                  paymentMethod === option.id
                    ? "rounded-lg border-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-left text-xs font-bold text-emerald-950"
                    : "rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:border-slate-300"
                }
              >
                {option.label}
              </button>
            ))}
          </div>
          {activePayment && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              {activePayment.hint}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Payment / Transaction Reference
          </label>
          <input
            type="text"
            required
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
            placeholder="e.g. TXN-8849201 or FT26349..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="rounded-lg bg-slate-50 p-3.5 text-xs text-slate-700">
          <div className="flex justify-between">
            <span>Selected Seats:</span>
            <span className="font-bold text-slate-900">
              {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
            </span>
          </div>
          <div className="mt-1.5 flex justify-between border-t border-slate-200 pt-1.5 text-sm">
            <span className="font-semibold text-slate-900">Total to Pay:</span>
            <span className="font-bold text-emerald-700">
              {totalAmount.toLocaleString()} ETB
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || selectedSeats.length === 0}
          className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "Verifying Payment & Generating Rist..."
            : `Pay ${totalAmount.toLocaleString()} ETB & Generate Traveling Rist`}
        </button>
      </form>
    </div>
  );
}