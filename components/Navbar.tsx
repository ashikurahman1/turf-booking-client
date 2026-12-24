"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false); // mobile menu
  const close = () => setOpen(false);

  async function handleLogout() {
    close();
    await logout();
    router.push("/");
  }

  // The same links serve the desktop bar and the mobile menu.
  const links = (
    <>
      <Link href="/" onClick={close} className="py-2 hover:text-pitch">
        Find a turf
      </Link>
      {loading ? null : user ? (
        <>
          <Link href="/dashboard" onClick={close} className="py-2 hover:text-pitch">
            Dashboard
          </Link>
          <button onClick={handleLogout} className="py-2 text-left hover:text-pitch">
            Log out
          </button>
          <span className="rounded-lg bg-mint px-3 py-1.5 text-pitch">{user.name}</span>
        </>
      ) : (
        <>
          <Link href="/login" onClick={close} className="py-2 hover:text-pitch">
            Log in
          </Link>
          <Link href="/register" onClick={close} className="btn-quiet">
            Sign up
          </Link>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <nav className="wrap flex h-16 items-center justify-between">
        <Logo />
        <div className="hidden items-center gap-7 text-sm font-semibold md:flex">{links}</div>
        <button
          className="-mr-2 p-3 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <svg viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d={open ? "M4 4l12 12M16 4L4 16" : "M2 5h16M2 10h16M2 15h16"} />
          </svg>
        </button>
      </nav>
      {open && <div className="wrap flex flex-col gap-1 border-t py-4 font-semibold md:hidden">{links}</div>}
    </header>
  );
}
