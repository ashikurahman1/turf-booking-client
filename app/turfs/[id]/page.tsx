"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Booking, Turf } from "@/lib/types";
import { gsap, useGSAP, withMotion } from "@/lib/gsap";
import { dayName, HOURS, hourLabel, isFree, taka, today, validDate } from "@/lib/format";
import { ErrorState, Loading, Notice, Rating, Spinner } from "@/components/ui";
import { TurfImage } from "@/components/CourtPlan";
import DateStrip from "@/components/DateStrip";
import Reviews from "@/components/Reviews";

const PARTS = [
  { name: "Morning", hours: HOURS.filter((h) => h < 12) },
  { name: "Afternoon", hours: HOURS.filter((h) => h >= 12 && h < 17) },
  { name: "Evening", hours: HOURS.filter((h) => h >= 17) },
];

export default function TurfDetailsPage() {
  return (
    <Suspense fallback={<Loading label="Loading turf" />}>
      <TurfDetails />
    </Suspense>
  );
}

function TurfDetails() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const [turf, setTurf] = useState<Turf | null>(null);
  const [error, setError] = useState("");

  // The home page can link straight to a date and hour.
  const [date, setDate] = useState(() => validDate(params.get("date")) ?? today());
  const [hour, setHour] = useState<number | null>(
    () => HOURS.find((h) => String(h) === params.get("hour")) ?? null,
  );
  const [taken, setTaken] = useState<number[] | null>(null); // null while loading
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [held, setHeld] = useState(false); // booked, but the payment page did not open

  const loadTurf = useCallback(() => {
    setError("");
    api<{ turf: Turf }>(`/turfs/${id}`)
      .then((d) => setTurf(d.turf))
      .catch((e) => setError((e as Error).message));
  }, [id]);

  const loadTaken = useCallback(() => {
    return api<{ taken: number[] }>(`/bookings/availability?turfId=${id}&date=${date}`)
      .then((d) => setTaken(d.taken))
      .catch(() => setProblem("Could not load the free hours. Refresh the page to try again."));
  }, [id, date]);

  useEffect(loadTurf, [loadTurf]);
  useEffect(() => {
    loadTaken();
  }, [loadTaken]);

  // The hours of a newly loaded day appear one after another.
  const hours = useRef<HTMLDivElement>(null);
  const ready = turf !== null && taken !== null;
  useGSAP(
    () => {
      if (!ready) return;
      withMotion(hours, () => {
        gsap.from("button", { y: 8, opacity: 0, duration: 0.25, stagger: 0.015, clearProps: "all" });
      });
    },
    { scope: hours, dependencies: [date, ready], revertOnUpdate: true },
  );

  function changeDate(next: string) {
    setDate(next);
    setHour(null);
    setTaken(null);
    setProblem("");
    setHeld(false);
  }

  // Only an hour that is really free counts as chosen.
  const chosen = hour !== null && taken && isFree(date, hour, taken) ? hour : null;

  async function book() {
    if (chosen === null) return;
    if (!user) {
      // Come back to the same date and hour after logging in.
      const back = `/turfs/${id}?date=${date}&hour=${chosen}`;
      router.push(`/login?redirect=${encodeURIComponent(back)}`);
      return;
    }
    setBusy(true);
    setProblem("");
    let bookingId = "";
    try {
      const { booking } = await api<{ booking: Booking }>("/bookings", {
        method: "POST",
        body: { turfId: id, date, slotHour: chosen },
      });
      bookingId = booking.id;
      const { url } = await api<{ url: string }>("/payments/checkout", {
        method: "POST",
        body: { bookingId },
      });
      window.location.href = url; // on to Stripe
    } catch (e) {
      if (bookingId) setHeld(true);
      else setProblem((e as Error).message);
      await loadTaken(); // someone may have just taken this hour
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="wrap py-10">
        <ErrorState message={error} onRetry={loadTurf} />
      </div>
    );
  }
  if (!turf) return <Loading label="Loading turf" />;

  // Shown next to the button, wherever the button is.
  const messages = (
    <>
      {problem && <Notice>{problem}</Notice>}
      {held && (
        <Notice>
          Your hour is held for 15 minutes, but the payment page did not open.{" "}
          <Link href="/dashboard/bookings" className="font-semibold underline">
            Pay from My bookings
          </Link>
        </Notice>
      )}
    </>
  );
  const bookButton = (
    <button onClick={book} disabled={chosen === null || busy} className="btn-main w-full">
      {busy && <Spinner />}
      {chosen === null ? "Choose an hour" : user ? `Book ${hourLabel(chosen)}` : "Log in to book"}
    </button>
  );

  return (
    <div className="wrap pt-6 pb-24 lg:pb-0">
      <Link href="/" className="text-sm font-semibold text-pitch hover:underline">
        All turfs
      </Link>

      <div className="mt-4 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div>
          <div className="h-56 overflow-hidden rounded-2xl sm:h-80">
            <TurfImage image={turf.image} name={turf.name} sport={turf.category?.name} />
          </div>
          <h1 className="display mt-6 text-3xl sm:text-4xl">{turf.name}</h1>
          <p className="mt-1 text-lg text-muted">
            {turf.category?.name} in {turf.location}
          </p>
          <div className="mt-2">
            <Rating value={turf.avgRating} count={turf.reviewCount} />
          </div>
          <p className="mt-5 max-w-prose leading-relaxed">{turf.description}</p>
          {turf.owner && <p className="mt-3 text-sm text-muted">Run by {turf.owner.name}</p>}
        </div>

        <section aria-label="Book this turf" className="panel p-5 lg:sticky lg:top-20 lg:row-span-2">
          <p className="text-2xl font-bold">
            {taka(turf.pricePerHour)}
            <span className="text-base font-normal text-muted"> per hour</span>
          </p>

          <div className="mt-4">
            <DateStrip value={date} onChange={changeDate} />
          </div>

          <div ref={hours} className="mt-4 space-y-4">
            {PARTS.map((part) => (
              <fieldset key={part.name}>
                <legend className="mb-2 text-sm font-semibold">{part.name}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {part.hours.map((h) => {
                    const free = taken !== null && isFree(date, h, taken);
                    return (
                      <button
                        key={h}
                        type="button"
                        disabled={!free}
                        aria-pressed={chosen === h}
                        onClick={() => {
                          setHour(h);
                          setHeld(false);
                          setProblem("");
                        }}
                        className={`min-h-11 rounded-lg border text-sm font-semibold transition-colors ${
                          chosen === h
                            ? "border-bib bg-bib"
                            : free
                              ? "hover:border-pitch hover:bg-mint"
                              : "border-transparent bg-paper font-normal text-muted line-through"
                        }`}
                      >
                        {hourLabel(h)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">Crossed-out hours are booked or already over.</p>

          <div className="mt-4 space-y-3 border-t pt-4">
            {chosen !== null && (
              <div className="flex justify-between gap-4">
                <span>
                  {dayName(date)}, {hourLabel(chosen)} to {hourLabel(chosen + 1)}
                </span>
                <strong>{taka(turf.pricePerHour)}</strong>
              </div>
            )}
            <div className="hidden space-y-3 lg:block">
              {messages}
              {bookButton}
            </div>
            <p className="text-sm text-muted">You pay on Stripe. The owner then confirms your game.</p>
          </div>
        </section>

        <Reviews turf={turf} onChange={loadTurf} />
      </div>

      {/* On phones the button stays within thumb reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 space-y-3 border-t bg-white p-3 lg:hidden">
        {messages}
        <div className="flex items-center gap-4">
          <div className="shrink-0 pl-1 leading-tight">
            <p className="font-bold">{taka(turf.pricePerHour)}</p>
            <p className="text-xs text-muted">{chosen === null ? "per hour" : dayName(date)}</p>
          </div>
          {bookButton}
        </div>
      </div>
    </div>
  );
}
