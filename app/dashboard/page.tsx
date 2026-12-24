"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Booking, Category, Role } from "@/lib/types";
import { dayName, hourLabel, taka, today } from "@/lib/format";
import CountUp from "@/components/CountUp";
import { EmptyState, ErrorState, Loading, PageHead, StatusBadge } from "@/components/ui";

type Stats = {
  role: Role;
  users?: number;
  turfs?: number;
  bookings?: number;
  revenue?: number;
  spent?: number;
};

// The numbers each role sees. Money is written in taka.
function numbers(s: Stats): { label: string; value?: number; money?: boolean }[] {
  if (s.role === "ADMIN")
    return [
      { label: "Received", value: s.revenue, money: true },
      { label: "Bookings", value: s.bookings },
      { label: "Turfs", value: s.turfs },
      { label: "Users", value: s.users },
    ];
  if (s.role === "OWNER")
    return [
      { label: "Earned", value: s.revenue, money: true },
      { label: "Bookings", value: s.bookings },
      { label: "Turfs", value: s.turfs },
    ];
  return [
    { label: "Games booked", value: s.bookings },
    { label: "Spent", value: s.spent, money: true },
  ];
}

export default function OverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const isPlayer = user?.role === "USER";

  useEffect(() => {
    Promise.all([
      api<Stats>("/users/stats"),
      api<{ bookings: Booking[] }>(isPlayer ? "/bookings/mine" : "/bookings/owner"),
    ])
      .then(([s, b]) => {
        setStats(s);
        setBookings(b.bookings);
      })
      .catch((e) => setError((e as Error).message));
  }, [isPlayer]);

  if (error) return <ErrorState message={error} />;
  if (!stats) return <Loading />;

  // Players see the games ahead of them, owners see what they must confirm.
  const list = bookings
    .filter((b) =>
      isPlayer ? b.date >= today() && !["CANCELLED", "COMPLETED"].includes(b.status) : b.status === "PAID",
    )
    .sort((a, b) => a.date.localeCompare(b.date) || a.slotHour - b.slotHour)
    .slice(0, 5);

  return (
    <>
      <PageHead title={`Hello, ${user?.name}`} />

      <dl className="panel grid grid-cols-2 divide-line sm:flex sm:divide-x">
        {numbers(stats).map(({ label, value = 0, money }) => (
          <div key={label} className="flex-1 p-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="display mt-1 text-2xl sm:text-3xl">
              <CountUp value={value} format={money ? taka : undefined} />
            </dd>
          </div>
        ))}
      </dl>

      {user?.role === "ADMIN" && <TurfsBySport />}

      {user?.role !== "ADMIN" && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">{isPlayer ? "Your next games" : "Waiting for you to confirm"}</h2>
          {list.length === 0 ? (
            isPlayer ? (
              <EmptyState
                title="No games coming up"
                hint="Pick a day and see which grounds are free."
                action={
                  <Link href="/" className="btn-main">
                    Find a turf
                  </Link>
                }
              />
            ) : (
              <EmptyState title="Nothing to confirm" hint="New paid bookings will show up here." />
            )
          ) : (
            <ul className="panel divide-y">
              {list.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="font-semibold">{b.turf?.name}</p>
                    <p className="text-sm text-muted">
                      {dayName(b.date)} at {hourLabel(b.slotHour)}
                      {!isPlayer && `, ${b.user?.name}`}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
          {list.length > 0 && (
            <Link href={isPlayer ? "/dashboard/bookings" : "/dashboard/turf-bookings"} className="btn-quiet mt-4">
              {isPlayer ? "All my bookings" : "Open turf bookings"}
            </Link>
          )}
        </section>
      )}
    </>
  );
}

// A bar per sport, for the admin.
function TurfsBySport() {
  const [sports, setSports] = useState<Category[]>([]);

  useEffect(() => {
    api<{ categories: Category[] }>("/categories")
      .then((d) => setSports(d.categories))
      .catch(() => {}); // the numbers above still work without this chart
  }, []);

  const count = (c: Category) => c._count?.turfs ?? 0;
  const most = Math.max(1, ...sports.map(count));
  if (sports.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold">Turfs by sport</h2>
      <ul className="panel space-y-3 p-5">
        {[...sports]
          .sort((a, b) => count(b) - count(a))
          .map((c) => (
            <li key={c.id} className="grid grid-cols-[6rem_1fr_1.5rem] items-center gap-3 text-sm">
              <span>{c.name}</span>
              <span className="h-4">
                <span
                  className="block h-full rounded-r bg-pitch"
                  style={{ width: `${(count(c) / most) * 100}%` }}
                />
              </span>
              <span className="text-right font-semibold">{count(c)}</span>
            </li>
          ))}
      </ul>
    </section>
  );
}
