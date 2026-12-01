"use client";

import { useEffect, useRef } from "react";

function toLocalInputValue(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function LocalDateTimeInput({
  name,
  label,
  value,
  required,
  offsetName,
}: {
  name: string;
  label: string;
  value?: string | null;
  required?: boolean;
  offsetName?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const offsetRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const localValue = toLocalInputValue(value);
    if (inputRef.current) inputRef.current.value = localValue;
    if (offsetRef.current) {
      offsetRef.current.value = localValue
        ? String(new Date(localValue).getTimezoneOffset())
        : String(new Date().getTimezoneOffset());
    }
  }, [value]);

  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <input
        ref={inputRef}
        name={name}
        type="datetime-local"
        required={required}
        onChange={(event) => {
          if (offsetRef.current && event.currentTarget.value) {
            offsetRef.current.value = String(
              new Date(event.currentTarget.value).getTimezoneOffset(),
            );
          }
        }}
        className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
      />
      <input
        ref={offsetRef}
        type="hidden"
        name={offsetName ?? `${name}TimezoneOffset`}
        defaultValue="0"
      />
    </label>
  );
}
