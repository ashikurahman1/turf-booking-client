"use client";
import { api } from "@/lib/api";
import { turfSchema } from "@/lib/schemas";
import type { Category, Turf } from "@/lib/types";
import { useForm } from "@/lib/useForm";
import { SelectField, TextArea, TextField } from "@/components/Field";
import { Notice, Spinner } from "@/components/ui";

// One form for both adding (no turf given) and editing.
export default function TurfForm({
  turf,
  categories,
  onClose,
  onSaved,
}: {
  turf?: Turf;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const form = useForm(turfSchema, {
    name: turf?.name ?? "",
    location: turf?.location ?? "",
    categoryId: turf?.categoryId ?? "",
    pricePerHour: turf ? String(turf.pricePerHour) : "",
    image: turf?.image ?? "",
    description: turf?.description ?? "",
  });

  const save = form.submit(async (data) => {
    await api(turf ? `/turfs/${turf.id}` : "/turfs", { method: turf ? "PATCH" : "POST", body: data });
    onSaved();
  });

  return (
    <form onSubmit={save} noValidate className="panel mb-8 grid items-start gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <h2 className="text-xl font-bold sm:col-span-2">{turf ? `Edit ${turf.name}` : "Add a turf"}</h2>
      <TextField label="Name" placeholder="Green Field Turf" {...form.field("name")} />
      <TextField label="Area and city" placeholder="Mirpur, Dhaka" {...form.field("location")} />
      <SelectField label="Sport" placeholder="Choose a sport" {...form.field("categoryId")}>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <TextField label="Price per hour (৳)" placeholder="1200" inputMode="numeric" {...form.field("pricePerHour")} />
      <TextField
        className="sm:col-span-2"
        label="Photo link (optional)"
        type="url"
        placeholder="https://example.com/turf.jpg"
        hint="Without a photo, we show a drawing of the court."
        {...form.field("image")}
      />
      <TextArea
        className="sm:col-span-2"
        label="Description"
        rows={3}
        placeholder="Size, surface, lights, parking, changing rooms"
        {...form.field("description")}
      />
      {form.problem && (
        <div className="sm:col-span-2">
          <Notice>{form.problem}</Notice>
        </div>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <button disabled={form.busy} className="btn-main">
          {form.busy && <Spinner />}
          {turf ? "Save changes" : "Add turf"}
        </button>
        <button type="button" onClick={onClose} className="btn-quiet">
          Cancel
        </button>
      </div>
    </form>
  );
}
