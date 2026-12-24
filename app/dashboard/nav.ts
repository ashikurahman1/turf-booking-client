import type { Role } from "@/lib/types";

// Dashboard pages and who may open each one. The layout uses this list for both
// the menu and the page guard, so the two can never disagree.
export const PAGES: { href: string; label: string; roles: Role[] }[] = [
  { href: "/dashboard", label: "Overview", roles: ["USER", "OWNER", "ADMIN"] },
  { href: "/dashboard/bookings", label: "My bookings", roles: ["USER", "OWNER", "ADMIN"] },
  { href: "/dashboard/my-turfs", label: "My turfs", roles: ["OWNER", "ADMIN"] },
  { href: "/dashboard/turf-bookings", label: "Turf bookings", roles: ["OWNER", "ADMIN"] },
  { href: "/dashboard/users", label: "Users", roles: ["ADMIN"] },
  { href: "/dashboard/categories", label: "Sports", roles: ["ADMIN"] },
  { href: "/dashboard/payments", label: "Payments", roles: ["ADMIN"] },
];
