"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { Select } from "@/components/admin/Dropdown";
import { PrimaryButton } from "@/components/admin/ui";
import { UNRECORDED } from "@/lib/spms-records";
import { DEGREE_LABELS } from "@/lib/data";

type AcademicYear = { academicYear: string | null };
type SupervisorOption = { id: string; name: string };

export default function ProjectsFilter({
  academicYears,
  supervisors,
  initialSearch,
  initialYear,
  initialDegree,
  initialSupervisor = "",
}: {
  academicYears: AcademicYear[];
  supervisors?: SupervisorOption[];
  initialSearch: string;
  initialYear: string;
  initialDegree: string;
  initialSupervisor?: string;
}) {
  const router = useRouter();

  const yearOptions = [
    { value: "", label: "All Years" },
    ...academicYears
      .filter((y): y is AcademicYear & { academicYear: string } => Boolean(y.academicYear))
      .map((y) => ({ value: y.academicYear, label: y.academicYear })),
  ];
  if (initialYear && !yearOptions.some(({ value }) => value === initialYear)) {
    yearOptions.push({ value: initialYear, label: initialYear === UNRECORDED ? "Not recorded" : initialYear });
  }

  const degreeOptions = [
    { value: "", label: "All Degrees" },
    ...Object.entries(DEGREE_LABELS).map(([value, label]) => ({ value, label })),
  ];

  const supervisorOptions = supervisors
    ? [
        { value: "", label: "All Lecturers" },
        ...supervisors.map((s) => ({ value: s.id, label: s.name })),
      ]
    : undefined;
  if (
    supervisorOptions &&
    initialSupervisor &&
    !supervisorOptions.some(({ value }) => value === initialSupervisor)
  ) {
    supervisorOptions.push({
      value: initialSupervisor,
      label: initialSupervisor === UNRECORDED ? "Unassigned" : initialSupervisor,
    });
  }

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const params = new URLSearchParams();
      const search = (form.get("search") as string) || "";
      const year = (form.get("year") as string) || "";
      const degree = (form.get("degree") as string) || "";
      const supervisor = (form.get("supervisor") as string) || initialSupervisor;
      if (search) params.set("search", search);
      if (year) params.set("year", year);
      if (degree) params.set("degree", degree);
      if (supervisor) params.set("supervisor", supervisor);
      router.push(`/spms/projects?${params.toString()}`);
    },
    [router, initialSupervisor]
  );

  return (
    <form className="flex flex-wrap gap-3" onSubmit={handleSubmit}>
      <input
        type="text"
        name="search"
        defaultValue={initialSearch}
        placeholder="Search projects…"
        className="flex-1 rounded-lg border border-forest-200 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20 sm:min-w-[200px]"
      />
      <Select
        name="year"
        defaultValue={initialYear}
        options={yearOptions}
        placeholder="All Years"
        className="w-44"
      />
      <Select
        name="degree"
        defaultValue={initialDegree}
        options={degreeOptions}
        placeholder="All Degrees"
        className="w-44"
      />
      {supervisorOptions && (
        <Select
          name="supervisor"
          defaultValue={initialSupervisor}
          options={supervisorOptions}
          placeholder="All Lecturers"
          className="w-52"
        />
      )}
      <PrimaryButton type="submit">Filter</PrimaryButton>
    </form>
  );
}
