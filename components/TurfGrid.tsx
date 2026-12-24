"use client";
import { useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, useGSAP, withMotion } from "@/lib/gsap";
import type { Turf } from "@/lib/types";
import { dayName, HOURS, hourLabel, isFree, taka } from "@/lib/format";
import { Rating } from "@/components/ui";
import { TurfImage } from "@/components/CourtPlan";

export default function TurfGrid({ turfs, date }: { turfs: Turf[]; date: string }) {
  const grid = useRef<HTMLDivElement>(null);
  const shown = turfs.map((t) => t.id).join();

  // Cards rise as they scroll into view, and their court lines draw themselves.
  // It runs again only when the list holds different turfs.
  useGSAP(
    () =>
      withMotion(grid, () => {
        gsap.set(".card", { y: 28, opacity: 0 });
        ScrollTrigger.batch(".card", {
          start: "top 95%",
          once: true,
          onEnter: (cards) => {
            gsap.to(cards, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power3.out", clearProps: "transform" });
            cards.forEach((card, i) => {
              const lines = card.querySelectorAll(".court-lines > :not([stroke-dasharray])");
              if (lines.length)
                gsap.from(lines, { drawSVG: 0, duration: 0.9, delay: 0.15 + i * 0.08, stagger: 0.05, ease: "power2.inOut" });
            });
          },
        });
      }),
    { scope: grid, dependencies: [shown], revertOnUpdate: true },
  );

  return (
    <div ref={grid} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {turfs.map((turf) => (
        <TurfCard key={turf.id} turf={turf} date={date} />
      ))}
    </div>
  );
}

function TurfCard({ turf, date }: { turf: Turf; date: string }) {
  const free = HOURS.filter((h) => isFree(date, h, turf.taken ?? []));
  // Most games are after work, so offer evening hours first.
  const evening = free.filter((h) => h >= 17);
  const shown = (evening.length >= 3 ? evening : free).slice(0, 3);

  return (
    <article className="card panel group relative flex flex-col overflow-hidden transition-colors hover:border-pitch">
      <div className="relative h-44 overflow-hidden">
        <div className="h-full transition-transform duration-500 group-hover:scale-105">
          <TurfImage image={turf.image} name={turf.name} sport={turf.category?.name} />
        </div>
        <span className="absolute top-3 left-3 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold">
          {turf.category?.name}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg leading-snug font-bold">
            {/* The ::after covers the card, so the whole card opens the turf. */}
            <Link href={`/turfs/${turf.id}?date=${date}`} className="after:absolute after:inset-0">
              {turf.name}
            </Link>
          </h2>
          <p className="shrink-0 text-lg font-bold">
            {taka(turf.pricePerHour)}
            <span className="text-sm font-normal text-muted">/hour</span>
          </p>
        </div>
        <p className="mt-0.5 text-muted">{turf.location}</p>
        <div className="mt-1.5">
          <Rating value={turf.avgRating} count={turf.reviewCount} />
        </div>

        <div className="mt-4 border-t pt-3">
          <p className="text-sm text-muted">
            {dayName(date)}: {free.length ? `${free.length} hours free` : "no hours left"}
          </p>
          {shown.length > 0 && (
            <div className="mt-2 flex gap-2">
              {shown.map((h) => (
                <Link
                  key={h}
                  href={`/turfs/${turf.id}?date=${date}&hour=${h}`}
                  aria-label={`Book ${turf.name}, ${dayName(date)} at ${hourLabel(h)}`}
                  className="relative z-10 flex min-h-10 flex-1 items-center justify-center rounded-lg bg-mint text-sm font-semibold text-pitch transition-colors hover:bg-bib hover:text-ink"
                >
                  {hourLabel(h)}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
