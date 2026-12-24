import type { ReactNode } from "react";
import CourtPlan from "@/components/CourtPlan";

// The frame around the login and sign-up forms.
export default function AuthCard({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="wrap py-10 sm:py-16">
      <div className="panel mx-auto grid max-w-4xl overflow-hidden md:grid-cols-2">
        <CourtPlan sport="football" className="hidden h-full w-full md:block" />
        <div className="min-w-0 p-6 sm:p-10">
          <h1 className="display text-3xl">{title}</h1>
          <p className="mt-2 text-muted">{hint}</p>
          <div className="mt-6 space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
