"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import type { AlumniSurveyResponse } from "@prisma/client";
import { exportAlumniSurveyData } from "@/app/staff-panel/actions";

const headers = [
  "full_name",
  "email",
  "phone",
  "graduation_year",
  "programme",
  "employment_status",
  "employer",
  "job_title",
  "industry",
  "preparation_rating",
  "curriculum_rating",
  "recommend_rating",
  "skills_feedback",
  "feedback",
  "willing_to_mentor",
  "read",
  "submitted_at",
];

function escape(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function toRow(r: AlumniSurveyResponse) {
  return [
    escape(r.fullName),
    escape(r.email),
    escape(r.phone ?? ""),
    escape(r.graduationYear),
    escape(r.programme),
    escape(r.employmentStatus),
    escape(r.employer ?? ""),
    escape(r.jobTitle ?? ""),
    escape(r.industry ?? ""),
    r.preparationRating,
    r.curriculumRating,
    r.recommendRating,
    escape(r.skillsFeedback ?? ""),
    escape(r.feedback ?? ""),
    r.willingToMentor,
    r.read,
    new Date(r.createdAt).toISOString(),
  ].join(",");
}

export default function AlumniSurveyExport() {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const responses = await exportAlumniSurveyData();
      if (!responses || responses.length === 0) return;

      const csv = [headers.join(","), ...responses.map(toRow)].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "alumni-survey-responses.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-lg border border-forest-200 bg-white px-4 py-2.5 text-sm font-semibold text-forest-800 transition-colors hover:border-forest-400 disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {loading ? "Exporting…" : "Export CSV"}
    </button>
  );
}
