"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import {
  createApplication,
  type ApplicationState,
} from "../actions";

type CompanyOption = { id: string; name: string };

function TodayDateField({ errors }: { errors?: string[] }) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inputRef.current || inputRef.current.value) return;
    const today = new Date();
    const localDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    inputRef.current.value = localDate;
  }, []);

  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">Application date</span>
      <input
        ref={inputRef}
        name="applicationDate"
        type="date"
        required
        className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
      />
      {errors?.map((error) => (
        <span key={error} className="mt-1 block text-xs text-red-600">{error}</span>
      ))}
    </label>
  );
}

export function NewApplicationForm({ companies }: { companies: CompanyOption[] }) {
  const [state, action, pending] = useActionState<ApplicationState, FormData>(
    createApplication,
    {},
  );

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <Link
        href="/dashboard/applications"
        className="text-sm font-semibold text-[var(--primary)]"
      >
        Back to applications
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Add application</h1>
      {state.error && (
        <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <form action={action} className="mt-6 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">Link to company record (optional)</span>
            <select
              name="companyId"
              defaultValue=""
              onChange={(event) => {
                const company = companies.find((item) => item.id === event.currentTarget.value);
                const companyNameField =
                  event.currentTarget.form?.elements.namedItem("companyName");
                if (company && companyNameField instanceof HTMLInputElement) {
                  companyNameField.value = company.name;
                }
              }}
              className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
            >
              <option value="">No company record</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>{company.name}</option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-[var(--muted)]">
              When linked, the saved company name will be used for this application.
            </span>
            {state.fieldErrors?.companyId?.map((error) => (
              <span key={error} className="mt-1 block text-xs text-red-600">{error}</span>
            ))}
          </label>
          <Field label="Company name" name="companyName" required errors={state.fieldErrors?.companyName} />
          <Field label="Job title" name="jobTitle" required errors={state.fieldErrors?.jobTitle} />
          <Field label="Posting URL" name="postingUrl" type="url" errors={state.fieldErrors?.postingUrl} />
          <Field label="Location" name="location" errors={state.fieldErrors?.location} />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">Work mode</span>
            <select name="workMode" className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm">
              <option value="">Not specified</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="on_site">On-site</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">Employment type</span>
            <select name="employmentType" className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm">
              <option value="">Not specified</option>
              <option value="full_time">Full-time</option>
              <option value="part_time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </label>
          <TodayDateField errors={state.fieldErrors?.applicationDate} />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">Status</span>
            <select name="status" className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm">
              <option value="wishlist">Wishlist</option>
              <option value="applied">Applied</option>
              <option value="screening">Screening</option>
              <option value="interview">Interview</option>
              <option value="assessment">Assessment</option>
              <option value="offer">Offer</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <Field label="Minimum salary" name="salaryMin" type="number" errors={state.fieldErrors?.salaryMin} />
          <Field label="Maximum salary" name="salaryMax" type="number" errors={state.fieldErrors?.salaryMax} />
          <Field label="Salary currency" name="salaryCurrency" placeholder="USD" maxLength={3} errors={state.fieldErrors?.salaryCurrency} />
        </div>
        <label className="mt-5 block">
          <span className="mb-1.5 block text-xs font-semibold">Notes</span>
          <textarea name="notes" rows={5} className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <div className="mt-6 border-t border-[var(--border)] pt-5">
          <button disabled={pending} className="h-10 rounded-[var(--radius-md)] bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(91,97,230,.18)] disabled:opacity-60">
            {pending ? "Saving..." : "Save application"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  placeholder,
  maxLength,
  errors,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  maxLength?: number;
  errors?: string[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={maxLength}
        className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
      />
      {errors?.map((error) => (
        <span key={error} className="mt-1 block text-xs text-red-600">{error}</span>
      ))}
    </label>
  );
}
