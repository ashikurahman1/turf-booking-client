"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { loginSchema } from "@/lib/schemas";
import { useForm } from "@/lib/useForm";
import AuthCard from "@/components/AuthCard";
import { TextField } from "@/components/Field";
import GoogleButton from "@/components/GoogleButton";
import { Loading, Notice, Spinner } from "@/components/ui";

// The server sends one of these words back when a Google sign-in does not work.
const GOOGLE_PROBLEMS: Record<string, string | undefined> = {
  failed: "Google sign-in did not work. Please try again.",
  blocked: "Your account is blocked",
  setup: "Google sign-in is not set up yet. Please use your email and password.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();

  // Go back to the page that asked for a login, but only within this site.
  const asked = params.get("redirect") ?? "";
  const redirect = /^\/(?![/\\])/.test(asked) ? asked : "/dashboard";

  const form = useForm(loginSchema, { email: "", password: "" });
  const googleProblem = GOOGLE_PROBLEMS[params.get("google") ?? ""];

  const submit = form.submit(async ({ email, password }) => {
    await login(email, password);
    router.push(redirect);
  });

  return (
    <AuthCard title="Log in" hint="Book a ground or check your next game.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          {...form.field("email")}
        />
        <TextField
          label="Password"
          type="password"
          placeholder="Your password"
          autoComplete="current-password"
          {...form.field("password")}
        />
        {form.problem && <Notice>{form.problem}</Notice>}
        <button disabled={form.busy} className="btn-main w-full">
          {form.busy && <Spinner />}
          Log in
        </button>
      </form>
      <GoogleButton returnTo={redirect} />
      {googleProblem && <Notice>{googleProblem}</Notice>}
      <p className="text-sm text-muted">
        New here?{" "}
        <Link href="/register" className="font-semibold text-pitch hover:underline">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
