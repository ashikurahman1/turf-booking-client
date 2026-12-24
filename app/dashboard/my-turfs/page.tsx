"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Category, Turf } from "@/lib/types";
import { taka } from "@/lib/format";
import { EmptyState, ErrorState, Loading, Notice, PageHead } from "@/components/ui";
import { TurfImage } from "@/components/CourtPlan";
import TurfForm from "./TurfForm";

export default function MyTurfsPage() {
  const [turfs, setTurfs] = useState<Turf[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [problem, setProblem] = useState("");
  const [editing, setEditing] = useState<Turf | "new" | null>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const [t, c] = await Promise.all([
        api<{ turfs: Turf[] }>("/turfs/mine/list"),
        api<{ categories: Category[] }>("/categories"),
      ]);
      setTurfs(t.turfs);
      setCategories(c.categories);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action: () => Promise<unknown>) {
    setProblem("");
    try {
      await action();
      await load();
    } catch (e) {
      setProblem((e as Error).message);
    }
  }

  const toggle = (t: Turf) =>
    run(() => api(`/turfs/${t.id}`, { method: "PATCH", body: { isActive: !t.isActive } }));

  function remove(t: Turf) {
    if (confirm(`Delete ${t.name}?`)) run(() => api(`/turfs/${t.id}`, { method: "DELETE" }));
  }

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!turfs) return <Loading />;

  const addButton = (
    <button onClick={() => setEditing("new")} className="btn-main">
      Add a turf
    </button>
  );

  return (
    <>
      <PageHead title="My turfs" action={!editing && turfs.length > 0 && addButton} />

      {editing && (
        <TurfForm
          key={editing === "new" ? "new" : editing.id}
          turf={editing === "new" ? undefined : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
      {problem && (
        <div className="mb-4">
          <Notice>{problem}</Notice>
        </div>
      )}

      {turfs.length === 0 && !editing ? (
        <EmptyState title="List your first turf" hint="Players can book it as soon as you save it." action={addButton} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {turfs.map((t) => (
            <li key={t.id} className="panel overflow-hidden">
              <div className={`h-32 ${t.isActive ? "" : "opacity-40"}`}>
                <TurfImage
                  image={t.image}
                  name={t.name}
                  sport={categories.find((c) => c.id === t.categoryId)?.name}
                />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/turfs/${t.id}`} className="text-lg font-bold hover:underline">
                    {t.name}
                  </Link>
                  <span className="font-bold">{taka(t.pricePerHour)}</span>
                </div>
                <p className="text-muted">
                  {t.location}
                  {!t.isActive && ". Hidden from players"}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => {
                      setEditing(t);
                      window.scrollTo({ top: 0 });
                    }}
                    className="btn-small"
                  >
                    Edit
                  </button>
                  <button onClick={() => toggle(t)} className="btn-small">
                    {t.isActive ? "Hide" : "Show to players"}
                  </button>
                  <button onClick={() => remove(t)} className="btn-small text-foul">
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
