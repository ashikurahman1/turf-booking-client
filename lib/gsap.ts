// GSAP with the plugins we use, registered once.
import type { RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, MotionPathPlugin, ScrollTrigger, SplitText);

// Run an animation only for visitors who have not asked for less motion.
// Everyone else simply sees the finished state. Selectors inside "animate" only
// look within "scope".
export function withMotion(scope: RefObject<Element | null>, animate: () => void) {
  gsap.matchMedia(scope).add("(prefers-reduced-motion: no-preference)", animate);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
