"use client";
// Client-side guard for private pages.
// - not logged in  -> send to /login and remember where to come back to
// - wrong role     -> send to the dashboard home
import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Loading } from "@/components/ui";
import type { Role } from "@/lib/types";

export default function RequireAuth({
  roles,
  children,
}: {
  roles?: Role[];
  children: ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    } else if (roles && !roles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [user, loading, roles, router, pathname]);

  if (loading) return <Loading label="Checking your session..." />;
  if (!user || (roles && !roles.includes(user.role))) return <Loading />;
  return <>{children}</>;
}
