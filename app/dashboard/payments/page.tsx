"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { dayName, hourLabel, taka } from "@/lib/format";
import { EmptyState, ErrorState, Loading, PageHead } from "@/components/ui";

type Payment = {
  id: string;
  amount: number;
  status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  user?: { name: string; email: string };
  booking?: { date: string; slotHour: number; turf?: { name: string } };
};

const LABELS = {
  PAID: { text: "Paid", style: "bg-mint text-pitch" },
  PENDING: { text: "Not paid yet", style: "bg-[#fff0e6] text-[#8f3f0c]" },
  REFUNDED: { text: "Refunded", style: "bg-[#eef0ef] text-muted" },
  FAILED: { text: "Failed", style: "bg-[#fbeae8] text-foul" },
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ payments: Payment[] }>("/payments")
      .then((d) => setPayments(d.payments))
      .catch((e) => setError((e as Error).message));
  }, []);

  if (error) return <ErrorState message={error} />;
  if (!payments) return <Loading />;

  const total = payments.filter((p) => p.status === "PAID").reduce((sum, p) => sum + p.amount, 0);

  return (
    <>
      <PageHead title="Payments" hint={`${taka(total)} received in total`} />
      {payments.length === 0 ? (
        <EmptyState title="No payments yet" hint="Payments show up when players check out." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Player</th>
                <th>Booking</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span className="font-semibold">{p.user?.name}</span>
                    <br />
                    <span className="text-muted">{p.user?.email}</span>
                  </td>
                  <td>
                    {p.booking?.turf?.name}
                    <br />
                    <span className="text-muted">
                      {p.booking && `${dayName(p.booking.date)} at ${hourLabel(p.booking.slotHour)}`}
                    </span>
                  </td>
                  <td>{taka(p.amount)}</td>
                  <td>
                    <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${LABELS[p.status].style}`}>
                      {LABELS[p.status].text}
                    </span>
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
