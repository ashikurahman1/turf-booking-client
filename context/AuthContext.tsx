"use client";
// Holds the logged-in user for the whole app.
// On first load it asks the API "who am I?" so a page refresh keeps you logged in.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import type { RegisterInput } from "@/lib/schemas";
import type { User } from "@/lib/types";

type AuthResponse = { user: User };

type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterInput) => Promise<User>;
  loginWithGoogle: (credential: string) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // true until we know who the user is

  // Restore the session on first load from the login cookie.
  useEffect(() => {
    api<{ user: User }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const data = await api<AuthResponse>("/auth/login", { method: "POST", body: { email, password } });
    setUser(data.user);
    return data.user;
  }

  async function register(payload: RegisterInput) {
    const data = await api<AuthResponse>("/auth/register", { method: "POST", body: payload });
    setUser(data.user);
    return data.user;
  }

  async function loginWithGoogle(credential: string) {
    const data = await api<AuthResponse>("/auth/google", { method: "POST", body: { credential } });
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
