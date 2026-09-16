"use client";

import { useState } from "react";
import { PenLine, X } from "lucide-react";
import { Field, PrimaryButton, baseInput } from "../ui";

export default function TenureEditModal({
  action,
  year,
}: {
  action: (formData: FormData) => Promise<void>;
  year: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-forest-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-800 transition-colors hover:border-forest-400"
      >
        <PenLine className="h-3.5 w-3.5" />
        Edit
      </button>

      {open && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center">
          <div
            className="absolute inset-0 bg-forest-950/40 backdrop-blur-sm animate-fade-in"
            onClick={() => setOpen(false)}
          />
          <div className="relative mx-4 w-full max-w-sm rounded-2xl border border-forest-100 bg-white p-6 text-left animate-scale-in">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-ink-soft hover:bg-forest-50"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-display text-lg font-bold text-forest-900">
              Edit Tenure
            </h3>
            <form
              action={async (formData) => {
                await action(formData);
                setOpen(false);
              }}
              className="mt-4 space-y-3"
            >
              <Field label="Academic Year" htmlFor={`tenure-year-modal`}>
                <input
                  id={`tenure-year-modal`}
                  name="year"
                  defaultValue={year}
                  required
                  placeholder="e.g. 2025/2026"
                  className={baseInput}
                />
              </Field>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-forest-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:border-forest-400"
                >
                  Cancel
                </button>
                <PrimaryButton type="submit">Save</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}