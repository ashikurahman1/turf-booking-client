"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { dayName, hourLabel, taka } from "@/lib/format";
import { EmptyState, ErrorState, Loading, Notice, PageHead, StatusBadge } from "@/components/ui";

export default function TurfBookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setBookings((await api<{ bookings: Booking[] }>("/bookings/owner")).bookings);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(id: string, action: "approve" | "complete" | "cancel") {
    if (action === "cancel" && !confirm("Cancel this player's booking? If they paid, the money goes back to them.")) return;
    setProblem("");
    try {
      await api(`/bookings/${id}/${action}`, { method: "PATCH" });
      await load();
    } catch (e) {
      setProblem((e as Error).message);
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!bookings) return <Loading />;

  return (
    <>
      <PageHead title="Turf bookings" hint="Confirm paid bookings, then mark them played after the game." />
      {problem && (
        <div className="mb-4">
          <Notice>{problem}</Notice>
        </div>
      )}
      {bookings.length === 0 ? (
        <EmptyState title="No bookings yet" hint="When a player books one of your turfs, it shows up here." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Turf</th>
                <th>Player</th>
                <th>Amount</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="whitespace-nowrap">
                    <span className="font-semibold">{dayName(b.date)}</span>
                    <br />
                    {hourLabel(b.slotHour)}
                  </td>
                  <td>{b.turf?.name}</td>
                  <td>
                    {b.user?.name}
                    <br />
                    <span className="text-muted">{b.user?.email}</span>
                  </td>
                  <td>{taka(b.amount)}</td>
                  <td>
                    <StatusBadge status={b.status} />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {b.status === "PAID" && (
                        <button
                          onClick={() => act(b.id, "approve")}
                          className="btn-small border-bib bg-bib hover:bg-bib-dark"
                        >
                          Confirm
                        </button>
                      )}
                      {b.status === "APPROVED" && (
                        <button onClick={() => act(b.id, "complete")} className="btn-small">
                          Mark played
                        </button>
                      )}
                      {!["COMPLETED", "CANCELLED"].includes(b.status) && (
                        <button onClick={() => act(b.id, "cancel")} className="btn-small text-foul">
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
