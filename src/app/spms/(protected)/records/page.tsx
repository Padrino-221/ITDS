import Link from "next/link";
import { AdminCard, AdminPageHeader, DataTable, PrimaryButton, SecondaryLink } from "@/components/admin/ui";
import { Select } from "@/components/admin/Dropdown";
import { getSortedSupervisorOptions } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { requireSpmsAdmin } from "@/lib/spms-auth";
import { pagination } from "@/lib/utils";
import { recordsHref, UNRECORDED } from "@/lib/spms-records";

export const metadata = { title: "Academic Year Records" };

export default async function SpmsRecordsPage({ searchParams }: {
  searchParams: Promise<{ year?: string; supervisor?: string; page?: string }>;
}) {
  await requireSpmsAdmin();
  const params = await searchParams;
  const [supervisors, configuredYears, academicYears, counts] = await Promise.all([
    getSortedSupervisorOptions(),
    prisma.setting.findMany({ where: { key: { startsWith: "spms_year_" } }, select: { value: true } }),
    prisma.academicYear.findMany({ select: { year: true } }),
    prisma.project.groupBy({ by: ["supervisorId", "academicYear"], _count: { _all: true } }),
  ]);

  const years = [...new Set([
    ...configuredYears.map(({ value }) => value),
    ...academicYears.map(({ year }) => year),
    ...counts.flatMap(({ academicYear }) => academicYear ? [academicYear] : []),
  ].filter(Boolean))].sort((a, b) => b.localeCompare(a, "en", { numeric: true }));
  if (counts.some(({ academicYear }) => !academicYear)) years.push(UNRECORDED);

  const year = years.find((value) => value === params.year);
  const supervisor = supervisors.find((person) => person.id === params.supervisor)?.id
    ?? (params.supervisor === UNRECORDED ? UNRECORDED : undefined);
  const selectedYears = year ? [year] : years;
  const totals = new Map<string, number>();
  for (const { supervisorId, academicYear, _count } of counts) {
    const key = JSON.stringify([supervisorId ?? UNRECORDED, academicYear || UNRECORDED]);
    totals.set(key, (totals.get(key) ?? 0) + _count._all);
  }

  const people = [...supervisors];
  if (counts.some(({ supervisorId }) => !supervisorId)) people.push({ id: UNRECORDED, name: "Unassigned" });

  const rows = people.filter(({ id }) => !supervisor || id === supervisor).flatMap((person) =>
    selectedYears.flatMap((currentYear) => {
      const key = JSON.stringify([person.id, currentYear]);
      const count = totals.get(key) ?? 0;
      if (!count && !supervisor && !year) return [];
      return [{ key, person, year: currentYear, count }];
    })
  );
  const { page, totalPages, skip } = pagination(params.page, rows.length, 20);

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Academic Year Records" description="Project totals by supervisor and academic year." action={<SecondaryLink href="/spms/dashboard">Back to dashboard</SecondaryLink>} />
      <AdminCard title="Filters">
        <form method="get" className="flex flex-wrap items-end gap-4">
          <div className="min-w-48 flex-1">
            <span className="mb-1.5 block text-sm font-semibold">Supervisor</span>
            <Select
              name="supervisor"
              defaultValue={supervisor ?? ""}
              options={[
                { value: "", label: "All supervisors" },
                ...people.map((person) => ({ value: person.id, label: person.name })),
              ]}
            />
          </div>
          <div className="min-w-40 flex-1">
            <span className="mb-1.5 block text-sm font-semibold">Academic year</span>
            <Select
              name="year"
              defaultValue={year ?? ""}
              options={[
                { value: "", label: "All years" },
                ...years.map((value) => ({
                  value,
                  label: value === UNRECORDED ? "Not recorded" : value,
                })),
              ]}
            />
          </div>
          <PrimaryButton type="submit">Apply filters</PrimaryButton>
          {(year || supervisor) && <SecondaryLink href="/spms/records">Clear</SecondaryLink>}
        </form>
      </AdminCard>
      <AdminCard title="Supervisor breakdown">
        <DataTable rows={rows.slice(skip, skip + 20)} pagination={{ page, totalPages, basePath: recordsHref("/spms/records", { year, supervisor }) }} getKey={(row) => row.key} emptyMessage="No projects match these filters." columns={[
          { key: "supervisor", header: "Supervisor", cell: (row) => row.person.name },
          { key: "year", header: "Academic year", cell: (row) => row.year === UNRECORDED ? "Not recorded" : row.year },
          {
            key: "count", header: "Projects", align: "right",
            cell: (row) => (
              <Link href={recordsHref("/spms/projects", { year: row.year, supervisor: row.person.id })}
                aria-label={`${row.count} projects for ${row.person.name}, ${row.year === UNRECORDED ? "year not recorded" : row.year}`}
                className="inline-flex rounded px-2 py-1 font-bold tabular-nums text-forest-800 underline underline-offset-4 hover:text-gold-600">
                {row.count}
              </Link>
            ),
          },
        ]} />
      </AdminCard>
    </div>
  );
}
