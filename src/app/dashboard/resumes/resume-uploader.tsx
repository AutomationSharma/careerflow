"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveResumeMetadata } from "../workflow-actions";
import { createClient } from "@/lib/supabase/client";
import { primaryButtonClass } from "../_components";

const allowedTypes = new Map([
  [".pdf", "application/pdf"],
  [".doc", "application/msword"],
  [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
]);
const maximumSize = 6 * 1024 * 1024;

export function ResumeUploader() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    const name = String(data.get("name") ?? "").trim();
    const description = String(data.get("description") ?? "").trim();
    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a PDF, DOC, or DOCX file.");
      return;
    }
    const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    const expectedType = allowedTypes.get(extension);
    if (!expectedType || file.type !== expectedType) {
      setError("File type must match a PDF, DOC, or DOCX document.");
      return;
    }
    if (file.size > maximumSize) {
      setError("Files must be 6 MB or smaller.");
      return;
    }
    if (!name || name.length > 160 || description.length > 1000) {
      setError("Enter a resume name (up to 160 characters) and a description under 1,000 characters.");
      return;
    }

    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      setBusy(false);
      setError("Your session expired. Sign in again before uploading.");
      return;
    }

    const safeExtension = extension;
    const filePath = `${authData.user.id}/${crypto.randomUUID()}${safeExtension}`;
    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(filePath, file, { contentType: expectedType, upsert: false });
    if (uploadError) {
      console.error("Resume upload failed:", uploadError.message);
      setBusy(false);
      setError("The resume could not be uploaded. Check your connection and try again.");
      return;
    }

    const saved = await saveResumeMetadata({
      name,
      description,
      filePath,
      fileName: file.name,
      fileSize: file.size,
      mimeType: expectedType,
    });
    if (saved.error) {
      const { error: cleanupError } = await supabase.storage.from("resumes").remove([filePath]);
      if (cleanupError) {
        console.error("Failed to clean up uploaded resume after metadata error:", cleanupError.message);
      }
      setBusy(false);
      setError(
        cleanupError
          ? `${saved.error} The uploaded file could not be cleaned up; contact support.`
          : saved.error,
      );
      return;
    }

    form.reset();
    if (fileInput.current) fileInput.current.value = "";
    setBusy(false);
    router.refresh();
  }

  return (
    <form onSubmit={upload} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold">Resume name</span>
        <input name="name" required maxLength={160} placeholder="Product Manager resume" className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold">Description (optional)</span>
        <input name="description" maxLength={1000} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold">Resume file</span>
        <input
          ref={fileInput}
          name="file"
          type="file"
          required
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="block w-full text-sm"
        />
        <span className="mt-1 block text-xs text-[var(--muted)]">PDF, DOC, or DOCX; maximum 6 MB. Files are stored privately.</span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={busy} className={`${primaryButtonClass} disabled:opacity-60`}>
        {busy ? "Uploading…" : "Upload resume"}
      </button>
    </form>
  );
}
