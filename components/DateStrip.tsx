"use client";
// Seven days as buttons, plus a calendar for anything later.
import { addDays, dateLabel, today } from "@/lib/format";
import { useShowSelected } from "@/lib/useShowSelected";

export default function DateStrip({
  value,
  onChange,
  onDark = false,
}: {
  value: string;
  onChange: (date: string) => void;
  onDark?: boolean;
}) {
  const row = useShowSelected<HTMLDivElement>(value);
  const start = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const idle = onDark ? "border-white/25 text-white hover:bg-white/10" : "bg-white hover:bg-mint";
  const later = !days.includes(value);

  return (
    <div ref={row} className="-mx-1 flex gap-2 overflow-x-auto p-1">
      {days.map((d, i) => (
        <button
          key={d}
          type="button"
          aria-pressed={d === value}
          onClick={() => onChange(d)}
          className={`min-w-16 shrink-0 rounded-xl border px-3 py-2 text-center transition-colors ${
            d === value ? "border-bib bg-bib text-ink" : idle
          }`}
        >
          <span className="block text-xs">{i === 0 ? "Today" : dateLabel(d, { weekday: "short" })}</span>
          <span className="block text-lg leading-tight font-bold">{dateLabel(d, { day: "numeric" })}</span>
        </button>
      ))}
      <input
        type="date"
        aria-label="Pick a later date"
        min={start}
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className={`shrink-0 rounded-xl border px-3 text-sm ${
          later ? "border-bib bg-bib text-ink" : idle
        } ${onDark && !later ? "[color-scheme:dark]" : ""}`}
      />
    </div>
  );
}
