"use client";

import { useRef, useState } from "react";
import { Send } from "lucide-react";
import { sendLecturersEmail } from "@/app/spms/(protected)/actions";
import { Field, PrimaryButton } from "@/components/admin/ui";

export default function BroadcastForm({ recipientCount }: { recipientCount: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sentCount, setSentCount] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSentCount(null);
    setSubmitting(true);
    try {
      const result = await sendLecturersEmail(new FormData(e.currentTarget));
      if (result.error) {
        setError(result.error);
      } else if (result.success) {
        setSentCount(result.sentCount ?? recipientCount);
        formRef.current?.reset();
      }
    } catch {
      setError("An unexpected error occurred while sending the email.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {sentCount !== null && (
        <p role="status" className="rounded-lg border border-forest-200 bg-forest-50 px-4 py-3 text-sm font-medium text-forest-800">
          Email sent successfully to {sentCount} active lecturer{sentCount === 1 ? "" : "s"}.
        </p>
      )}

      <Field label="Subject" required>
        <input
          type="text"
          name="subject"
          required
          maxLength={200}
          placeholder="e.g. Final Year Project Submission Deadline"
          className="w-full rounded-lg border border-forest-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
        />
      </Field>

      <Field label="Message" required>
        <textarea
          name="message"
          required
          rows={8}
          maxLength={10000}
          placeholder="Write your announcement to all active lecturers..."
          className="w-full rounded-lg border border-forest-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-soft/60 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
        />
      </Field>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-forest-100 pt-4">
        <p className="text-xs text-ink-soft">
          Will be emailed to <strong className="text-forest-950">{recipientCount}</strong> active lecturer
          {recipientCount === 1 ? "" : "s"}.
        </p>
        <PrimaryButton type="submit" disabled={submitting || recipientCount === 0}>
          <Send className="h-4 w-4" aria-hidden="true" />
          {submitting ? "Sending..." : "Send to All Lecturers"}
        </PrimaryButton>
      </div>
    </form>
  );
}
