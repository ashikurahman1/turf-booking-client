// A top-down plan of the playing surface, drawn per sport.
// Used wherever a turf has no photo, so every card still says what you play there.

// "court-lines" lets the cards draw these lines one by one (see TurfGrid).
const lines = { className: "court-lines", fill: "none", stroke: "#fff", strokeWidth: 2, strokeOpacity: 0.85 };

function Football() {
  return (
    <>
      <rect width="320" height="200" fill="#1a7a49" />
      {[0, 80, 160, 240].map((x) => (
        <rect key={x} x={x} width="40" height="200" fill="#1f8752" />
      ))}
      <g {...lines}>
        <rect x="24" y="22" width="272" height="156" />
        <path d="M160 22v156" />
        <circle cx="160" cy="100" r="26" />
        <path d="M24 58h42v84H24M296 58h-42v84h42" />
        <path d="M24 80h16v40H24M296 80h-16v40h16" />
        <path d="M66 86a18 18 0 0 1 0 28M254 86a18 18 0 0 0 0 28" />
      </g>
      <circle cx="160" cy="100" r="3" fill="#fff" />
    </>
  );
}

function Cricket() {
  return (
    <>
      <rect width="320" height="200" fill="#4c8a3c" />
      <ellipse cx="160" cy="100" rx="146" ry="88" fill="#5a9a48" />
      <g {...lines}>
        <ellipse cx="160" cy="100" rx="146" ry="88" />
        <ellipse cx="160" cy="100" rx="82" ry="54" strokeDasharray="7 7" />
      </g>
      <rect x="124" y="90" width="72" height="20" fill="#dcc48e" />
      <path d="M134 86v28M186 86v28" stroke="#fff" strokeWidth="2" />
    </>
  );
}

function Badminton() {
  return (
    <>
      <rect width="320" height="200" fill="#17566d" />
      <rect x="36" y="34" width="248" height="132" fill="#217291" />
      <g {...lines}>
        <rect x="36" y="34" width="248" height="132" />
        <path d="M36 44h248M36 156h248M52 34v132M268 34v132M124 34v132M196 34v132" />
        <path d="M36 100h88M196 100h88" />
      </g>
      <path d="M160 26v148" stroke="#fff" strokeWidth="3" strokeDasharray="3 3" />
    </>
  );
}

function Basketball() {
  return (
    <>
      <rect width="320" height="200" fill="#8c3f22" />
      <rect x="24" y="22" width="272" height="156" fill="#c97a45" />
      <path d="M24 74h56v52H24zM296 74h-56v52h56z" fill="#a9512d" />
      <g {...lines}>
        <rect x="24" y="22" width="272" height="156" />
        <path d="M160 22v156" />
        <circle cx="160" cy="100" r="22" />
        <path d="M24 74h56v52H24M296 74h-56v52h56" />
        <path d="M80 80a20 20 0 0 1 0 40M240 80a20 20 0 0 0 0 40" />
        <path d="M24 36h18a64 64 0 0 1 0 128H24M296 36h-18a64 64 0 0 0 0 128h18" />
      </g>
    </>
  );
}

function OpenCourt() {
  return (
    <>
      <rect width="320" height="200" fill="#3f6b5a" />
      <g {...lines}>
        <rect x="24" y="22" width="272" height="156" />
        <path d="M160 22v156" />
      </g>
    </>
  );
}

const plans: Record<string, () => React.ReactNode> = {
  football: Football,
  cricket: Cricket,
  badminton: Badminton,
  basketball: Basketball,
};

export default function CourtPlan({ sport = "", className = "" }: { sport?: string; className?: string }) {
  const Plan = plans[sport.toLowerCase()] ?? OpenCourt;
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <Plan />
    </svg>
  );
}

// A turf's photo, or the court plan when it has none.
export function TurfImage({
  image,
  name,
  sport,
}: {
  image?: string | null;
  name: string;
  sport?: string;
}) {
  if (!image) return <CourtPlan sport={sport} className="block h-full w-full" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image} alt={name} className="h-full w-full object-cover" />;
}
