// Small shared UI pieces, so every page looks and behaves the same.
import type { ReactNode } from "react";
import type { BookingStatus } from "@/lib/types";

export function Spinner() {
  return (
    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-20 text-muted">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  action,
  art,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  art?: ReactNode;
}) {
  return (
    <div className="panel px-6 py-14 text-center">
      {art}
      <p className="text-lg font-bold">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-sm text-muted">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="panel px-6 py-14 text-center">
      <p className="text-lg font-bold">This did not load</p>
      <p className="mt-1 text-muted">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-quiet mt-5">
          Try again
        </button>
      )}
    </div>
  );
}

// An error message next to the action that caused it.
export function Notice({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div role="alert" className="rounded-xl bg-[#fbeae8] px-4 py-3 text-sm text-foul">
      {children}
    </div>
  );
}

export function PageHead({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-2xl sm:text-3xl">{title}</h1>
        {hint && <p className="mt-1 text-muted">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function StarIcon({ filled = true, className = "h-4 w-4" }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill={filled ? "#e39a12" : "#cfd8d2"} aria-hidden="true">
      <path d="m10 1.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
    </svg>
  );
}

export function Rating({ value = 0, count = 0 }: { value?: number; count?: number }) {
  if (!count) return <span className="text-sm text-muted">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold">
      <StarIcon />
      {value.toFixed(1)}
      <span className="font-normal text-muted">
        ({count} {count === 1 ? "review" : "reviews"})
      </span>
    </span>
  );
}

// Status in words a player understands, not the database value.
const statuses: Record<BookingStatus, { label: string; style: string }> = {
  PENDING: { label: "Payment due", style: "bg-[#fff0e6] text-[#8f3f0c]" },
  PAID: { label: "Waiting for owner", style: "bg-[#e4eef8] text-[#1c4f80]" },
  APPROVED: { label: "Confirmed", style: "bg-mint text-pitch" },
  COMPLETED: { label: "Played", style: "bg-[#e9eceb] text-[#3c4a44]" },
  CANCELLED: { label: "Cancelled", style: "bg-[#fbeae8] text-foul" },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const s = statuses[status];
  return (
    <span className={`inline-block rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${s.style}`}>
      {s.label}
    </span>
  );
}

export function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
      <button onClick={() => onPage(page - 1)} disabled={page <= 1} className="btn-quiet">
        Previous
      </button>
      <span className="text-sm text-muted">
        Page {page} of {totalPages}
      </span>
      <button onClick={() => onPage(page + 1)} disabled={page >= totalPages} className="btn-quiet">
        Next
      </button>
    </nav>
  );
}
