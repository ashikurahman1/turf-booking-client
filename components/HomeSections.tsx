import Link from "next/link";

const STEPS = [
  { title: "Pick an hour", text: "Every hour you see is really free. Once it is booked, nobody else can take it." },
  { title: "Pay online", text: "Your hour is held for 15 minutes while you pay with Stripe." },
  { title: "Get confirmed", text: "The owner confirms the game, and it shows up in My bookings." },
];

// Below the list, for people who are new here.
export default function HomeSections() {
  return (
    <div className="wrap mt-20 space-y-16">
      <section>
        <h2 className="display text-2xl sm:text-3xl">How booking works</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-pitch pt-4">
              <h3 className="text-lg font-bold">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-1 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-night p-6 text-white sm:p-10">
        <div>
          <h2 className="display text-2xl sm:text-3xl">Own a turf?</h2>
          <p className="mt-2 max-w-md text-[#cfe3d7]">
            List it, set your price, and let players book and pay without calling you.
          </p>
        </div>
        <Link href="/register" className="btn-main">
          List your turf
        </Link>
      </section>
    </div>
  );
}
