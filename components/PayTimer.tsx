"use client";
import { useEffect, useState } from "react";

// How long an unpaid hour stays reserved, counting down every second.
export default function PayTimer({ until, onEnd }: { until: string; onEnd: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((new Date(until).getTime() - now) / 1000));
  const over = left === 0;

  useEffect(() => {
    if (over) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [over]);

  // Reload once when the time is up: the server has released the hour by then.
  useEffect(() => {
    if (!over) return;
    const timer = setTimeout(onEnd, 1500);
    return () => clearTimeout(timer);
  }, [over, onEnd]);

  if (over) return <span className="text-sm text-muted">Time is up, releasing this hour</span>;
  return (
    <span className="text-sm text-muted tabular-nums">
      Pay within {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
}
