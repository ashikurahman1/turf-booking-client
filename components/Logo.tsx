import Link from "next/link";

// The mark is the centre circle and halfway line of a pitch.
export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#0e6b41" />
        <g fill="none" stroke="#fff" strokeWidth="2.4">
          <path d="M16 0v32" />
          <circle cx="16" cy="16" r="7" />
        </g>
        <circle cx="16" cy="16" r="2.6" fill="#ff7a33" />
      </svg>
      <span className="display text-lg">TurfBooking</span>
    </Link>
  );
}
