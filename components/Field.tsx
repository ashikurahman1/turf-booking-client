"use client";
import { useId, useState, type ReactNode } from "react";

// What form.field("...") returns.
type Connected = {
  name: string;
  value: string;
  error?: string;
  onChange: (e: { target: { value: string } }) => void;
  onBlur: () => void;
};
type Shared = Connected & { label: string; hint?: string; placeholder?: string; className?: string };

// The label, hint and error around an input. Screen readers get the same text.
function Frame({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-foul" : "text-muted"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

function describe(id: string, error?: string, hint?: string) {
  return { id, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? `${id}-note` : undefined };
}

export function TextField({
  label,
  hint,
  error,
  className,
  type = "text",
  ...input
}: Shared & {
  type?: "text" | "email" | "password" | "url";
  autoComplete?: string;
  inputMode?: "numeric";
  maxLength?: number;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  return (
    <Frame {...{ id, label, hint, error, className }}>
      <div className="relative">
        <input
          {...input}
          {...describe(id, error, hint)}
          type={isPassword && visible ? "text" : type}
          className={`field ${isPassword ? "pr-16" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-pitch"
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </Frame>
  );
}

export function TextArea({
  label,
  hint,
  error,
  className,
  ...input
}: Shared & { rows?: number; maxLength?: number }) {
  const id = useId();
  return (
    <Frame {...{ id, label, hint, error, className }}>
      <textarea {...input} {...describe(id, error, hint)} className="field" />
    </Frame>
  );
}

export function SelectField({
  label,
  hint,
  error,
  className,
  placeholder,
  children,
  ...input
}: Shared & { children: ReactNode }) {
  const id = useId();
  return (
    <Frame {...{ id, label, hint, error, className }}>
      <select {...input} {...describe(id, error, hint)} className="field">
        {placeholder && <option value="">{placeholder}</option>}
        {children}
      </select>
    </Frame>
  );
}
