import type { DegreeLevel } from "@prisma/client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Pagination } from "@/components/admin/ui";
import { DEGREE_LABELS } from "@/lib/data";

export function PublishedProjectsTable({ projects, page, totalPages, basePath }: {
  projects: { id: string; slug: string; title: string; degreeLevel: DegreeLevel; academicYear: string | null }[];
  page: number;
  totalPages: number;
  basePath: string;
}) {
  return (
    <>
    <div className="mt-6 overflow-x-auto rounded-2xl border border-forest-100 bg-white">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <thead className="bg-forest-50 text-xs font-semibold uppercase tracking-wider text-forest-800">
          <tr>
            <th scope="col" className="px-5 py-4">Project title</th>
            <th scope="col" className="px-5 py-4">Degree level</th>
            <th scope="col" className="px-5 py-4">Academic year</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-forest-100">
          {projects.map((project) => (
            <tr key={project.id} className="transition-colors hover:bg-forest-50/60">
              <th scope="row" className="w-3/5 px-5 py-4 font-semibold text-forest-950">
                <Link href={`/projects/${project.slug}`} className="group inline-flex items-center gap-2 hover:text-gold-600 hover:underline">
                  <span>{project.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                </Link>
              </th>
              <td className="px-5 py-4 text-ink-soft">{DEGREE_LABELS[project.degreeLevel]}</td>
              <td className="whitespace-nowrap px-5 py-4 text-ink-soft">{project.academicYear ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {totalPages > 1 && (
      <div className="mt-5">
        <Pagination page={page} totalPages={totalPages} basePath={basePath} />
      </div>
    )}
    </>
  );
}
