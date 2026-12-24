"use client";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Turf } from "@/lib/types";
import { dateLabel } from "@/lib/format";
import { reviewSchema } from "@/lib/schemas";
import { useForm } from "@/lib/useForm";
import { TextArea } from "@/components/Field";
import { Notice, StarIcon } from "@/components/ui";

const SCORES = [1, 2, 3, 4, 5];

export default function Reviews({ turf, onChange }: { turf: Turf; onChange: () => void }) {
  const { user } = useAuth();
  const form = useForm(reviewSchema, { rating: 5, comment: "" });

  const reviews = turf.reviews ?? [];
  const canWrite = user?.role === "USER" && !reviews.some((r) => r.userId === user.id);

  const submit = form.submit(async (data) => {
    // The server checks that this player really played here.
    await api("/reviews", { method: "POST", body: { turfId: turf.id, ...data } });
    form.reset();
    onChange();
  });

  return (
    <section className="border-t pt-6">
      <h2 className="text-xl font-bold">Reviews</h2>

      {canWrite && (
        <form onSubmit={submit} noValidate className="panel mt-4 space-y-3 p-4">
          <p className="font-semibold">Played here? Tell others how it was.</p>
          <div className="flex">
            {SCORES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => form.set("rating", n)}
                aria-pressed={form.values.rating === n}
                aria-label={`${n} out of 5`}
                className="p-1.5"
              >
                <StarIcon filled={n <= form.values.rating} className="h-7 w-7" />
              </button>
            ))}
          </div>
          <TextArea
            label="Your review"
            rows={2}
            placeholder="Surface, lights, parking..."
            {...form.field("comment")}
          />
          {form.problem && <Notice>{form.problem}</Notice>}
          <button disabled={form.busy} className="btn-quiet">
            Post review
          </button>
        </form>
      )}

      {reviews.length === 0 ? (
        <p className="mt-3 text-muted">No reviews yet. Players can write one after their game.</p>
      ) : (
        <ul className="mt-4 divide-y">
          {reviews.map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">{r.user?.name ?? "Player"}</span>
                <span role="img" aria-label={`${r.rating} out of 5`} className="flex">
                  {SCORES.map((n) => (
                    <StarIcon key={n} filled={n <= r.rating} />
                  ))}
                </span>
                <span className="text-sm text-muted">
                  {dateLabel(r.createdAt.slice(0, 10), { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              <p className="mt-1">{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
