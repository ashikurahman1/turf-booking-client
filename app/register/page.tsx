"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { registerSchema } from "@/lib/schemas";
import { useForm } from "@/lib/useForm";
import AuthCard from "@/components/AuthCard";
import { TextField } from "@/components/Field";
import { Notice, Spinner } from "@/components/ui";

const ROLES = [
  { value: "USER", title: "I play", hint: "Book hours at any turf" },
  { value: "OWNER", title: "I own a turf", hint: "List it and take bookings" },
] as const;

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const form = useForm(registerSchema, { name: "", email: "", password: "", role: "USER" });

  const submit = form.submit(async (data) => {
    await register(data);
    router.push(data.role === "OWNER" ? "/dashboard/my-turfs" : "/");
  });

  return (
    <AuthCard title="Create your account" hint="It takes less than a minute.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <fieldset className="grid grid-cols-2 gap-3">
          <legend className="sr-only">Account type</legend>
          {ROLES.map((r) => (
            <label
              key={r.value}
              className="cursor-pointer rounded-xl border p-3 has-checked:border-pitch has-checked:bg-mint has-focus-visible:outline-3 has-focus-visible:outline-bib"
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={form.values.role === r.value}
                onChange={() => form.set("role", r.value)}
                className="sr-only"
              />
              <span className="block font-semibold">{r.title}</span>
              <span className="block text-sm text-muted">{r.hint}</span>
            </label>
          ))}
        </fieldset>
        <TextField label="Name" placeholder="Rahim Uddin" autoComplete="name" {...form.field("name")} />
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
          placeholder="At least 6 characters"
          autoComplete="new-password"
          {...form.field("password")}
        />
        {form.problem && <Notice>{form.problem}</Notice>}
        <button disabled={form.busy} className="btn-main w-full">
          {form.busy && <Spinner />}
          Create account
        </button>
      </form>
      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-pitch hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
