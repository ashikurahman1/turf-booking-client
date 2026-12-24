"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/context/AuthContext";
import { useShowSelected } from "@/lib/useShowSelected";
import type { Role } from "@/lib/types";
import { PAGES } from "./nav";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const roles = PAGES.find((p) => p.href === pathname)?.roles;

  return (
    <RequireAuth roles={roles}>
      <div className="wrap grid grid-cols-1 gap-6 pt-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-10 md:pt-10">
        {/* A side menu on desktop, a scrolling row of tabs on phones. */}
        {user && <Menu role={user.role} pathname={pathname} />}
        <div>{children}</div>
      </div>
    </RequireAuth>
  );
}

function Menu({ role, pathname }: { role: Role; pathname: string }) {
  const row = useShowSelected<HTMLElement>(pathname);
  return (
    <nav
      ref={row}
      aria-label="Dashboard"
      className="-mx-4 flex gap-1 overflow-x-auto px-4 py-1 md:sticky md:top-24 md:mx-0 md:flex-col md:self-start md:px-0"
    >
      {PAGES.filter((p) => p.roles.includes(role)).map((p) => (
        <Link
          key={p.href}
          href={p.href}
          aria-current={pathname === p.href ? "page" : undefined}
          className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            pathname === p.href ? "bg-pitch text-white" : "hover:bg-mint"
          }`}
        >
          {p.label}
        </Link>
      ))}
    </nav>
  );
}
