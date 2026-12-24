"use client";
import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, withMotion } from "@/lib/gsap";

// The pitch is drawn line by line, then the ball is kicked into the goal.
export default function Hero({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () =>
      withMotion(root, () => {
        const words = SplitText.create("h1", { type: "words" }).words;
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from(words, { y: 36, opacity: 0, duration: 0.6, stagger: 0.07 })
          .from(".hero-item", { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.3)
          .from(".pitch-line", { drawSVG: "50% 50%", duration: 1, stagger: 0.08, ease: "power2.inOut" }, 0.1)
          // The ball is drawn in the goal, so x: 0, y: 0 is the finish.
          .set(".ball", { x: -302, y: 25, scale: 0, transformOrigin: "center" }, 0)
          .to(".ball", { scale: 1, duration: 0.35, ease: "back.out(3)" }, 0.9)
          .to(".ball", { motionPath: [{ x: -302, y: 25 }, { x: -170, y: -95 }, { x: 0, y: 0 }], duration: 0.85, ease: "power2.in" }, 1.35)
          .fromTo(".goal", { stroke: "#ff7a33", strokeOpacity: 1 }, { stroke: "#fff", strokeOpacity: 0.2, duration: 1.4, immediateRender: false }, 2.2)
          .fromTo(".goal", { x: 9 }, { x: 0, duration: 0.9, ease: "elastic.out(1.2, 0.3)", immediateRender: false }, 2.2);
      }),
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-night text-white">
      <svg
        viewBox="0 0 700 420"
        className="absolute top-0 right-0 hidden h-full lg:block"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeOpacity="0.2"
        aria-hidden="true"
      >
        <path className="pitch-line" d="M330-10v440" />
        <circle className="pitch-line" cx="330" cy="210" r="92" />
        <path className="pitch-line" d="M720 60H540v300h180" />
        <path className="pitch-line" d="M540 160a62 62 0 0 0 0 100" />
        <path className="goal" d="M612 130h50v160h-50M629 130v160M645 130v160M612 162h50M612 194h50M612 226h50M612 258h50" />
        <circle cx="330" cy="210" r="4" fill="#fff" />
        <circle className="ball" cx="632" cy="185" r="11" fill="#ff7a33" stroke="none" />
      </svg>
      <div className="wrap relative py-12 sm:py-16">{children}</div>
    </section>
  );
}
