"use client";

import { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import type { DepartmentStaffRole } from "@prisma/client";
import { Checkbox, Field, PrimaryButton, TextArea, TextInput } from "@/components/admin/ui";
import { Select } from "@/components/admin/Dropdown";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { staffRoleLabels } from "@/lib/department-staff";

export type StaffMember = {
  id: string;
  name: string;
  role: DepartmentStaffRole;
  bio: string | null;
  photo: string | null;
  published: boolean;
};

/**
 * Create or edit a department staff profile in a modal. Staff profiles are
 * directory entries only — they are not linked to projects here.
 */
export default function DepartmentStaffModal({
  action,
  person,
}: {
  action: (formData: FormData) => Promise<void>;
  person?: StaffMember;
}) {
  const [open, setOpen] = useState(false);
  const editing = Boolean(person);

  return (
    <>
      {editing ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Edit ${person!.name}`}
          className="inline-flex items-center justify-center rounded-lg border border-forest-200 bg-white p-1.5 text-forest-700 transition-colors hover:border-forest-400 hover:text-forest-900"
        >
          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-forest-950 px-4 py-2.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-forest-800"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add staff member
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 text-left">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-forest-100 bg-white shadow-xl animate-scale-in">
            <form action={action} className="max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-forest-100 px-6 py-4">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-forest-950">
                  {editing ? (
                    <Pencil aria-hidden="true" className="h-5 w-5 text-gold-600" />
                  ) : (
                    <Plus aria-hidden="true" className="h-5 w-5 text-gold-600" />
                  )}
                  {editing ? "Edit staff member" : "Add a staff member"}
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-forest-50 hover:text-forest-900"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
                <Field label="Full name" required>
                  <TextInput
                    name="name"
                    required
                    minLength={2}
                    maxLength={160}
                    defaultValue={person?.name}
                    placeholder="e.g. Felicia Akoto-Danso"
                  />
                </Field>
                <Field label="Role" required>
                  <Select
                    name="role"
                    defaultValue={person?.role ?? "RESEARCH_ASSISTANT"}
                    options={Object.entries(staffRoleLabels).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                  />
                </Field>
                <Field
                  label="Biography"
                  className="sm:col-span-2"
                  hint="Shown on the public staff directory and on the About page for the department administrator."
                >
                  <TextArea name="bio" rows={5} maxLength={6000} defaultValue={person?.bio ?? ""} />
                </Field>
                <ImageUpload name="photo" label="Profile photo" defaultValue={person?.photo ?? undefined} />
                <div className="flex items-end">
                  <Checkbox
                    name="published"
                    label="Show on the public website"
                    defaultChecked={person?.published ?? false}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-forest-100 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-forest-200 bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition-colors hover:border-forest-400"
                >
                  Cancel
                </button>
                <PrimaryButton type="submit">
                  {editing ? "Save changes" : "Create profile"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
