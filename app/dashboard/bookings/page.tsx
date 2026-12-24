"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { dateLabel, hourLabel, taka } from "@/lib/format";
import PayTimer from "@/components/PayTimer";
import { EmptyState, ErrorState, Loading, Notice, PageHead, StatusBadge } from "@/components/ui";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");
  const [problem, setProblem] = useState("");
  const [acting, setActing] = useState(""); // id of the booking being changed

  const load = useCallback(async () => {
    setError("");
    try {
      setBookings((await api<{ bookings: Booking[] }>("/bookings/mine")).bookings);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(id: string, action: () => Promise<void>) {
    setActing(id);
    setProblem("");
    try {
      await action();
    } catch (e) {
      setProblem((e as Error).message);
    }
    setActing("");
  }

  const pay = (id: string) =>
    run(id, async () => {
      const { url } = await api<{ url: string }>("/payments/checkout", {
        method: "POST",
        body: { bookingId: id },
      });
      window.location.href = url;
    });

  const cancel = (b: Booking) =>
    run(b.id, async () => {
      const money = b.status === "PAID" ? ` You get ${taka(b.amount)} back.` : "";
      if (!confirm(`Cancel this booking? The hour opens up for others.${money}`)) return;
      await api(`/bookings/${b.id}/cancel`, { method: "PATCH" });
      await load();
    });

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!bookings) return <Loading />;

  return (
    <>
      <PageHead title="My bookings" />
      {problem && (
        <div className="mb-4">
          <Notice>{problem}</Notice>
        </div>
      )}
      {bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          hint="Your games will show up here."
          action={
            <Link href="/" className="btn-main">
              Find a turf
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {bookings.map((b) => (
            // Laid out like a match ticket: the date on the stub, details beside it.
            <li key={b.id} className={`panel flex overflow-hidden ${b.status === "CANCELLED" ? "opacity-70" : ""}`}>
              <div className="flex w-20 shrink-0 flex-col items-center justify-center border-r border-dashed bg-mint py-4 text-pitch sm:w-24">
                <span className="text-sm">{dateLabel(b.date, { weekday: "short" })}</span>
                <span className="display text-3xl leading-none">{dateLabel(b.date, { day: "numeric" })}</span>
                <span className="text-sm">{dateLabel(b.date, { month: "short" })}</span>
              </div>
              <div className="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 sm:px-6">
                <div>
                  <Link href={`/turfs/${b.turfId}`} className="text-lg font-bold hover:underline">
                    {b.turf?.name}
                  </Link>
                  <p className="text-muted">
                    {hourLabel(b.slotHour)} to {hourLabel(b.slotHour + 1)}, {b.turf?.location}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <StatusBadge status={b.status} />
                    <span className="font-semibold">{taka(b.amount)}</span>
                    {b.payment?.status === "REFUNDED" && <span className="text-muted">Money refunded</span>}
                    {b.holdUntil && <PayTimer until={b.holdUntil} onEnd={load} />}
                  </div>
                </div>
                <div className="flex gap-2">
                  {["PENDING", "PAID"].includes(b.status) && (
                    <button onClick={() => cancel(b)} disabled={acting === b.id} className="btn-quiet">
                      Cancel
                    </button>
                  )}
                  {b.status === "PENDING" && (
                    <button onClick={() => pay(b.id)} disabled={acting === b.id} className="btn-main">
                      Pay now
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
