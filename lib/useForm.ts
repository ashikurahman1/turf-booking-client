import { useState, type FormEvent } from "react";
import type { z } from "zod";
import { ApiError } from "@/lib/api";

// Values that are plain text can be connected to an input.
type TextKey<V> = { [K in keyof V]: V[K] extends string ? K : never }[keyof V] & string;

// One hook for every form. The schema gives the rules and the types: a field
// name that does not exist, or a wrong value type, is a compile error.
export function useForm<S extends z.AnyZodObject>(schema: S, initial: z.input<S>) {
  type Values = z.input<S>;
  type Errors = Partial<Record<string, string>>;

  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState(""); // an error about the whole form
  const [busy, setBusy] = useState(false);

  function check(next: Values): Errors {
    const result = schema.safeParse(next);
    const found: Errors = {};
    if (!result.success) for (const issue of result.error.issues) found[String(issue.path[0])] ??= issue.message;
    return found;
  }

  function set<K extends keyof Values & string>(name: K, value: Values[K]) {
    const next = { ...values, [name]: value };
    setValues(next);
    // Once a field shows an error, update it as the user fixes it.
    if (errors[name]) setErrors({ ...errors, [name]: check(next)[name] });
  }

  // Connects one input: <TextField {...form.field("email")} />
  function field(name: TextKey<Values>) {
    return {
      name,
      value: values[name] as string,
      error: errors[name],
      onChange: (e: { target: { value: string } }) => set(name, e.target.value as Values[typeof name]),
      // Check a field when the user leaves it, but do not complain about one
      // they only passed through.
      onBlur: () => values[name] && setErrors({ ...errors, [name]: check(values)[name] }),
    };
  }

  // Sends only data that passed the schema, already trimmed and converted.
  function submit(action: (data: z.output<S>) => Promise<unknown>) {
    return async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      const result = schema.safeParse(values);
      setProblem("");
      if (!result.success) return show(check(values), form);

      setErrors({});
      setBusy(true);
      try {
        await action(result.data);
      } catch (err) {
        const fields = err instanceof ApiError ? err.fields : undefined;
        if (fields && Object.keys(fields).some((key) => key in values)) show(fields, form);
        else setProblem((err as Error).message);
      } finally {
        setBusy(false);
      }
    };
  }

  // Show the errors and move to the first wrong field.
  function show(found: Errors, form: HTMLFormElement) {
    setErrors(found);
    const first = Object.keys(values).find((key) => found[key]);
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  function reset() {
    setValues(initial);
    setErrors({});
  }

  return { values, set, field, submit, reset, problem, busy };
}
