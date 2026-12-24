"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { filterSchema } from "@/lib/schemas";
import type { Category, Paginated, Turf } from "@/lib/types";
import { taka, today, validDate } from "@/lib/format";
import { EmptyState, ErrorState, Loading, Pager } from "@/components/ui";
import CourtPlan from "@/components/CourtPlan";
import DateStrip from "@/components/DateStrip";
import Hero from "@/components/Hero";
import HomeSections from "@/components/HomeSections";
import TurfGrid from "@/components/TurfGrid";

export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Home />
    </Suspense>
  );
}

function Home() {
  const router = useRouter();
  const params = useSearchParams();

  // The URL is the single source of truth for the filters, so a filtered list
  // can be shared, bookmarked and reached again with the Back button.
  const { search, category, maxPrice, sort, page } = filterSchema.parse(Object.fromEntries(params));
  const date = validDate(params.get("date")) ?? today();

  const [text, setText] = useState(search); // what is typed, before it is applied
  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<Paginated<Turf> | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page"); // a new filter starts at page 1
    router.replace(`/?${next}`, { scroll: false });
  }

  function clearFilters() {
    setText("");
    router.replace("/", { scroll: false });
  }

  useEffect(() => {
    api<{ categories: Category[] }>("/categories")
      .then((d) => setCategories(d.categories))
      .catch(() => {}); // the list still works without the sport buttons
  }, []);

  // Search, filter, sort and pagination all run on the server.
  useEffect(() => {
    let current = true; // ignore an older answer that arrives late
    const [field, order] = sort.split(":");
    const query = new URLSearchParams({ page: String(page), limit: "9", sort: field, order, date });
    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (maxPrice) query.set("maxPrice", maxPrice);
    api<Paginated<Turf>>(`/turfs?${query}`)
      .then((d) => {
        if (!current) return;
        setData(d);
        setError("");
      })
      .catch((e) => current && setError((e as Error).message));
    return () => {
      current = false;
    };
  }, [date, category, sort, search, maxPrice, page, attempt]);

  return (
    <>
      <Hero>
        <h1 className="display max-w-2xl text-4xl leading-[1.05] sm:text-6xl">Find a free hour. Go play.</h1>
        <p className="hero-item mt-4 max-w-md text-lg text-[#cfe3d7]">
          Pick a day to see which grounds are open, then book and pay online.
        </p>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter("search", text.trim());
          }}
          className="hero-item mt-8 flex max-w-xl gap-2"
        >
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Search by area or turf name"
            maxLength={100}
            placeholder="Area or turf name, e.g. Mirpur"
            className="field border-transparent text-ink"
          />
          <button className="btn-main">Search</button>
        </form>
        <div className="hero-item mt-4 max-w-2xl">
          <DateStrip value={date} onChange={(d) => setFilter("date", d)} onDark />
        </div>
      </Hero>

      <div className="wrap pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="-mx-1 flex max-w-full gap-2 overflow-x-auto p-1">
            <SportButton label="All sports" active={!category} onClick={() => setFilter("category", "")} />
            {categories.map((c) => (
              <SportButton
                key={c.id}
                label={c.name}
                sport={c.name}
                active={category === c.id}
                onClick={() => setFilter("category", c.id)}
              />
            ))}
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <select
              aria-label="Highest price per hour"
              value={maxPrice}
              onChange={(e) => setFilter("maxPrice", e.target.value)}
              className="field"
            >
              <option value="">Any price</option>
              {[1000, 1500, 2000, 3000].map((p) => (
                <option key={p} value={p}>
                  Up to {taka(p)}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => setFilter("sort", e.target.value)}
              className="field"
            >
              <option value="newest:desc">Newest</option>
              <option value="price:asc">Lowest price</option>
              <option value="price:desc">Highest price</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          {error ? (
            <ErrorState message={error} onRetry={() => setAttempt(attempt + 1)} />
          ) : !data ? (
            <Loading label="Finding turfs" />
          ) : data.items.length === 0 ? (
            <EmptyState
              title="No turf matches these filters"
              hint="Try another area, sport or price."
              action={
                <button onClick={clearFilters} className="btn-quiet">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <TurfGrid turfs={data.items} date={date} />
              <Pager
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                onPage={(p) => setFilter("page", String(p))}
              />
            </>
          )}
        </div>
      </div>

      <HomeSections />
    </>
  );
}

function SportButton({
  label,
  sport,
  active,
  onClick,
}: {
  label: string;
  sport?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors ${
        active ? "border-pitch bg-pitch text-white" : "bg-white hover:bg-mint"
      }`}
    >
      {sport && <CourtPlan sport={sport} className="h-5 w-8 rounded" />}
      {label}
    </button>
  );
}
