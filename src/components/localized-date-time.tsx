"use client";

import { useEffect, useRef } from "react";

export function LocalizedDateTime({
  value,
  dateOnly = false,
}: {
  value: string;
  dateOnly?: boolean;
}) {
  const elementRef = useRef<HTMLTimeElement>(null);

  useEffect(() => {
    const date = new Date(value);
    if (elementRef.current && !Number.isNaN(date.getTime())) {
      elementRef.current.textContent = new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        ...(dateOnly ? {} : { timeStyle: "short" }),
      }).format(date);
    }
  }, [dateOnly, value]);

  return (
    <time ref={elementRef} dateTime={value}>
      {new Date(value).toISOString()}
    </time>
  );
}
