"use client";
import { useRef } from "react";
import { gsap, useGSAP, withMotion } from "@/lib/gsap";

// A ball flying into the net, for the moment a booking is paid.
export default function GoalScene() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () =>
      withMotion(root, () => {
        gsap
          .timeline()
          .from(".post", { drawSVG: 0, duration: 0.5, ease: "power2.inOut" })
          .from(".net", { opacity: 0, duration: 0.3 }, 0.3)
          .set(".shot", { x: -200, y: 62, scale: 1.8, transformOrigin: "center" }, 0)
          .to(".shot", { motionPath: [{ x: -200, y: 62 }, { x: -100, y: -30 }, { x: 0, y: 0 }], scale: 1, duration: 0.6, ease: "power1.in" }, 0.6)
          .fromTo(".net", { scaleY: 1.07, scaleX: 1.03, transformOrigin: "50% 0%" }, { scaleX: 1, scaleY: 1, duration: 1.1, ease: "elastic.out(1.3, 0.25)", immediateRender: false }, 1.2);
      }),
    { scope: root },
  );

  const columns = Array.from({ length: 13 }, (_, i) => `M${56 + i * 16} 22v106`).join("");
  const rows = Array.from({ length: 6 }, (_, i) => `M42 ${38 + i * 16}h236`).join("");
  return (
    <svg ref={root} viewBox="0 0 320 150" className="mx-auto mb-6 w-full max-w-xs" fill="none" aria-hidden="true">
      <path className="net" d={columns + rows} stroke="#c3d0c7" strokeWidth="1.5" />
      <path className="post" d="M40 130V20h240v110" stroke="#12211b" strokeWidth="6" strokeLinejoin="round" />
      <path d="M8 130h304" stroke="#0e6b41" strokeWidth="4" strokeLinecap="round" />
      <circle className="shot" cx="222" cy="58" r="11" fill="#ff7a33" />
    </svg>
  );
}
