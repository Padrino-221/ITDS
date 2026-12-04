"use client";

import { useRef, useState } from "react";
import { spmsEmailShortcuts } from "@/lib/spms-email-shortcuts";
import { Send } from "lucide-react";
import { sendLecturersEmail } from "@/app/spms/(protected)/actions";
import { AdminCard, Checkbox, Field, PrimaryButton, SecondaryButton, TextArea, TextInput } from "@/components/admin/ui";

type Recipient = { id: string; name: string; email: string };

export default function BroadcastForm({ lecturers }: { lecturers: Recipient[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const recipientCount = selectedIds.length;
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
        setSelectedIds([]);
      }
    } catch {
      setError("An unexpected error occurred while sending the email.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <AdminCard title="Compose Email">
          <div className="mt-5 space-y-5">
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

            <Field label="Subject" htmlFor="broadcast-subject" required>
              <TextInput
                id="broadcast-subject"
                name="subject"
                required
                maxLength={200}
                placeholder="e.g. Final Year Project Submission Deadline"
              />
            </Field>

            <Field label="Message" htmlFor="broadcast-message" required>
              <TextArea
                id="broadcast-message"
                name="message"
                required
                rows={8}
                maxLength={10000}
                placeholder="Write your message..."
              />
            </Field>

            <fieldset disabled={submitting} className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-ink">Email shortcut buttons</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {spmsEmailShortcuts.map(({ id, label }) => (
                  <Checkbox
                    key={id}
                    label={label}
                    labelClassName="rounded-lg border border-forest-100 bg-forest-50/40 px-3 py-2 hover:border-forest-300"
                    name="shortcuts"
                    value={id}
                    defaultChecked={id === "sign-in"}
                  />
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-forest-100 pt-4">
              <p className="text-xs text-ink-soft">
                Will be emailed to <strong className="text-forest-950">{recipientCount}</strong> active lecturer
                {recipientCount === 1 ? "" : "s"}.
              </p>
              <PrimaryButton pending={submitting} disabled={recipientCount === 0}>
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? "Sending..." : "Send Email"}
              </PrimaryButton>
            </div>
          </div>
        </AdminCard>
      </div>

      <AdminCard title="Recipients">
        {lecturers.length === 0 ? (
          <p className="mt-5 text-sm text-ink-soft">No active lecturers found.</p>
        ) : (
          <fieldset disabled={submitting} className="mt-5">
            <legend className="sr-only">Select lecturers to email</legend>
            <div className="mb-3 flex flex-wrap gap-2">
              <SecondaryButton type="button" onClick={() => setSelectedIds(lecturers.map(({ id }) => id))} disabled={recipientCount === lecturers.length} className="disabled:opacity-50">
                Select all
              </SecondaryButton>
              <SecondaryButton type="button" onClick={() => setSelectedIds([])} disabled={recipientCount === 0} className="disabled:opacity-50">
                Clear selection
              </SecondaryButton>
            </div>
            <ul className="max-h-96 divide-y divide-forest-100 overflow-y-auto rounded-lg border border-forest-100">
              {lecturers.map(({ id, name, email }) => (
                <li key={id}>
                  <Checkbox
                    name="recipientIds"
                    value={id}
                    checked={selectedIds.includes(id)}
                    onChange={(event) => {
                      const checked = event.currentTarget.checked;
                      setSelectedIds((ids) => checked ? [...ids, id] : ids.filter((item) => item !== id));
                    }}
                    labelClassName="px-3 py-2.5 hover:bg-forest-50"
                    label={
                      <span className="min-w-0">
                        <span className="block font-medium text-forest-950">{name}</span>
                        <span className="block break-all text-xs text-ink-soft">{email}</span>
                      </span>
                    }
                  />
                </li>
              ))}
            </ul>
          </fieldset>
        )}
      </AdminCard>
    </form>
  );
}
