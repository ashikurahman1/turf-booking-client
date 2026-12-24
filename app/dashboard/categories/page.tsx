"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { ErrorState, Loading, Notice, PageHead } from "@/components/ui";
import CategoryForm from "./CategoryForm";
import CourtPlan from "@/components/CourtPlan";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState("");
  const [problem, setProblem] = useState("");
  const [renaming, setRenaming] = useState(""); // id of the sport being renamed;

  const load = useCallback(async () => {
    setError("");
    try {
      setCategories((await api<{ categories: Category[] }>("/categories")).categories);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(c: Category) {
    if (!confirm(`Delete ${c.name}?`)) return;
    setProblem("");
    try {
      await api(`/categories/${c.id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setProblem((e as Error).message);
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!categories) return <Loading />;

  return (
    <>
      <PageHead title="Sports" hint="Players filter turfs by these, and owners pick one for each turf." />
      <div className="mb-6">
        <CategoryForm
          label="New sport"
          onSave={async (name) => {
            await api("/categories", { method: "POST", body: { name } });
            await load();
          }}
        >
          <button className="btn-main">Add sport</button>
        </CategoryForm>
      </div>
      {problem && (
        <div className="mb-4">
          <Notice>{problem}</Notice>
        </div>
      )}

      <ul className="panel divide-y">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-3 p-4">
            <CourtPlan sport={c.name} className="h-10 w-16 shrink-0 rounded-lg" />
            {renaming === c.id ? (
              <CategoryForm
                label={`New name for ${c.name}`}
                initial={c.name}
                onSave={async (name) => {
                  await api(`/categories/${c.id}`, { method: "PATCH", body: { name } });
                  await load();
                  setRenaming("");
                }}
              >
                <button className="btn-small">Save</button>
                <button type="button" onClick={() => setRenaming("")} className="btn-small">
                  Cancel
                </button>
              </CategoryForm>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-sm text-muted">
                    {c._count?.turfs ?? 0} {c._count?.turfs === 1 ? "turf" : "turfs"}
                  </p>
                </div>
                <button onClick={() => setRenaming(c.id)} className="btn-small">
                  Rename
                </button>
                <button onClick={() => remove(c)} className="btn-small text-foul">
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
