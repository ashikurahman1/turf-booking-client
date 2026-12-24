"use client";
import type { ReactNode } from "react";
import { categorySchema } from "@/lib/schemas";
import { useForm } from "@/lib/useForm";
import { TextField } from "@/components/Field";
import { Notice } from "@/components/ui";

// A name and its buttons, used for adding a sport and for renaming one.
export default function CategoryForm({
  label,
  initial = "",
  onSave,
  children,
}: {
  label: string;
  initial?: string;
  onSave: (name: string) => Promise<void>;
  children: ReactNode;
}) {
  const form = useForm(categorySchema, { name: initial });
  return (
    <form
      onSubmit={form.submit(async ({ name }) => {
        await onSave(name);
        form.reset();
      })}
      noValidate
      className="max-w-md flex-1 space-y-3"
    >
      <TextField label={label} placeholder="Table tennis" {...form.field("name")} />
      {form.problem && <Notice>{form.problem}</Notice>}
      <div className="flex gap-2">{children}</div>
    </form>
  );
}
