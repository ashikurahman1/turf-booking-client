"use client";
import { useRef } from "react";
import { gsap, useGSAP, withMotion } from "@/lib/gsap";

// Counts from 0 to a number. The real value is in the HTML from the start, so
// it is correct even without the animation.
export default function CountUp({ value, format = String }: { value: number; format?: (n: number) => string }) {
  const el = useRef<HTMLSpanElement>(null);

  useGSAP(
    () =>
      withMotion(el, () => {
        const n = { now: 0 };
        gsap.to(n, {
          now: value,
          duration: 0.9,
          ease: "power2.out",
          onUpdate: () => {
            if (el.current) el.current.textContent = format(Math.round(n.now));
          },
        });
      }),
    { dependencies: [value] },
  );

  return <span ref={el}>{format(value)}</span>;
}
