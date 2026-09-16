"use client";

import { useState } from "react";
import { ChevronDown, Mail, MailOpen, Star } from "lucide-react";
import type { AlumniSurveyResponse } from "@prisma/client";
import { formatDateTime } from "@/lib/utils";
import { SecondaryButton } from "@/components/admin/ui";
import DeleteButton from "@/components/admin/DeleteButton";
import {
  deleteAlumniSurveyResponse,
  toggleAlumniSurveyRead,
} from "@/app/staff-panel/actions";

function Rating({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-forest-100 bg-forest-50/40 px-3 py-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
        {label}
      </p>
      <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-forest-900">
        <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
        {value}/5
      </p>
    </div>
  );
}

export default function AlumniSurveyCard({ response }: { response: AlumniSurveyResponse }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-xl border bg-white ${
        response.read ? "border-forest-100" : "border-gold-300 ring-1 ring-gold-200"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-3.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start gap-3 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-500/30"
        >
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-forest-900">{response.fullName}</h2>
            <p className="mt-0.5 truncate text-xs text-ink-soft">
              {response.programme} · Graduated {response.graduationYear} ·{" "}
              <a
                href={`mailto:${response.email}`}
                onClick={(e) => e.stopPropagation()}
                className="text-forest-700 hover:underline"
              >
                {response.email}
              </a>
              {response.phone ? ` · ${response.phone}` : ""}
              {` · Submitted ${formatDateTime(response.createdAt)}`}
            </p>
          </div>
          <ChevronDown
            className={`mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {response.willingToMentor && (
            <span className="hidden items-center rounded-lg bg-gold-50 px-2 py-1 text-[11px] font-semibold text-gold-700 lg:inline-flex">
              Mentors
            </span>
          )}
          <form action={toggleAlumniSurveyRead.bind(null, response.id)}>
            <SecondaryButton tone={response.read ? "default" : "gold"} title={response.read ? "Mark unread" : "Mark read"}>
              {response.read ? (
                <Mail className="h-3.5 w-3.5" />
              ) : (
                <MailOpen className="h-3.5 w-3.5" />
              )}
              <span className="sm:hidden"> {response.read ? "Unread" : "Read"}</span>
              <span className="hidden sm:inline">
                {response.read ? "Mark unread" : "Mark read"}
              </span>
            </SecondaryButton>
          </form>
          <DeleteButton
            action={deleteAlumniSurveyResponse.bind(null, response.id)}
            label="Delete"
          />
        </div>
      </div>

      {open && (
        <div className="space-y-4 border-t border-forest-100 px-5 py-4">
          {response.employmentStatus && (
            <p className="text-sm text-ink">
              {response.employmentStatus}
              {response.jobTitle ? ` · ${response.jobTitle}` : ""}
              {response.employer ? ` at ${response.employer}` : ""}
              {response.industry ? ` · ${response.industry}` : ""}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <Rating label="Career preparation" value={response.preparationRating} />
            <Rating label="Curriculum" value={response.curriculumRating} />
            <Rating label="Would recommend" value={response.recommendRating} />
          </div>

          {response.skillsFeedback && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Skills to emphasise
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                {response.skillsFeedback}
              </p>
            </div>
          )}
          {response.feedback && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Additional feedback
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                {response.feedback}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}