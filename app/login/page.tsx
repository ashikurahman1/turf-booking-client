"use client";
import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { loginSchema } from "@/lib/schemas";
import { useForm } from "@/lib/useForm";
import AuthCard from "@/components/AuthCard";
import { TextField } from "@/components/Field";
import GoogleButton from "@/components/GoogleButton";
import { Loading, Notice, Spinner } from "@/components/ui";

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();
  const params = useSearchParams();

  // Go back to the page that asked for a login, but only within this site.
  const asked = params.get("redirect") ?? "";
  const redirect = /^\/(?![/\\])/.test(asked) ? asked : "/dashboard";

  const form = useForm(loginSchema, { email: "", password: "" });
  const [googleProblem, setGoogleProblem] = useState("");

  const submit = form.submit(async ({ email, password }) => {
    await login(email, password);
    router.push(redirect);
  });

  const onGoogle = useCallback(
    (credential: string) => {
      loginWithGoogle(credential)
        .then(() => router.push(redirect))
        .catch((err) => setGoogleProblem((err as Error).message));
    },
    [loginWithGoogle, router, redirect],
  );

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
      <GoogleButton onCredential={onGoogle} />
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
