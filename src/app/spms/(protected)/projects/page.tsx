import { recordsHref, UNRECORDED } from "@/lib/spms-records";
import { DegreeLevel, type Prisma } from "@prisma/client";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSpmsAuth } from "@/lib/spms-auth";
import { DEGREE_LABELS, formatSupervisorName, getSortedSupervisorOptions } from "@/lib/data";
import {
  AdminPageHeader,
  DataTable,
  PAGE_SIZE,
  PrimaryLink,
} from "@/components/admin/ui";
import { SavedToast } from "@/components/admin/SavedToast";
import { Pencil, Download, Eye } from "lucide-react";
import DeleteConfirm from "@/components/spms/DeleteConfirm";
import ProjectsFilter from "@/components/spms/ProjectsFilter";

const actionClass = "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-forest-200 bg-white text-forest-800 transition-colors hover:border-forest-400 hover:bg-forest-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600";

function githubUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ["github.com", "www.github.com"].includes(url.hostname) &&
      !url.username && !url.password && url.pathname !== "/" ? url.href : null;
  } catch {
    return null;
  }
}

export const metadata = { title: "Projects" };

export default async function SpmsProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    year?: string;
    supervisor?: string;
    area?: string;
    degree?: string;
    created?: string;
    updated?: string;
  }>;
}) {
  const user = await requireSpmsAuth();
  const isAdmin = user.role === "ADMIN";
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  // Build where clause — lecturers see only their own projects
  const where: Prisma.ProjectWhereInput = {};
  if (!isAdmin) {
    where.supervisorId = user.id;
  } else if (params.supervisor) {
    where.supervisorId = params.supervisor === UNRECORDED ? null : params.supervisor;
  }
  if (params.search) {
    where.OR = [
      { title: { contains: params.search, mode: "insensitive" } },
      { studentName: { contains: params.search, mode: "insensitive" } },
    ];
  }
  if (params.year === UNRECORDED) {
    where.AND = [{ OR: [{ academicYear: null }, { academicYear: "" }] }];
  } else if (params.year) {
    where.academicYear = params.year;
  }
  const degree = Object.values(DegreeLevel).find((value) => value === params.degree);
  if (degree) where.degreeLevel = degree;

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      select: {
        id: true,
        title: true,
        degreeLevel: true,
        academicYear: true,
        studentName: true,
        documentUrl: true,
        githubLink: true,
        createdAt: true,
        supervisor: { select: { name: true, userTitle: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.project.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Get unique academic years and (for admins) lecturers for filters
  const [academicYears, supervisors] = await Promise.all([
    prisma.project.findMany({
      select: { academicYear: true },
      distinct: ["academicYear"],
      where: isAdmin ? {} : { supervisorId: user.id },
      orderBy: { academicYear: "desc" },
    }),
    isAdmin ? getSortedSupervisorOptions() : Promise.resolve(undefined),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={isAdmin ? "All Projects" : "My Projects"}
        description={`${total} project${total !== 1 ? "s" : ""} total`}
        action={
          <PrimaryLink href="/spms/projects/new">
            + New Project
          </PrimaryLink>
        }
      />

      <SavedToast saved={params.created} message="Project created successfully!" />
      <SavedToast saved={params.updated} message="Project updated successfully!" />

      {/* Filters */}
      <ProjectsFilter
        academicYears={academicYears}
        supervisors={supervisors}
        initialSearch={params.search ?? ""}
        initialYear={params.year ?? ""}
        initialDegree={params.degree ?? ""}
        initialSupervisor={isAdmin ? params.supervisor ?? "" : undefined}
      />

      {/* Projects table */}
      <DataTable
        rows={projects}
        getKey={(project) => project.id}
        emptyMessage="No projects found."
        pagination={{
          page,
          totalPages,
          basePath: recordsHref("/spms/projects", {
            search: params.search,
            year: params.year,
            degree: params.degree,
            supervisor: isAdmin ? params.supervisor : undefined,
          }),
        }}
        columns={[

          {
            key: "title",
            header: "Title",
            className: "max-w-xs",
            cell: (project) => (
              <span className="line-clamp-1 font-medium text-forest-900">
                {project.title}
              </span>
            ),
          },
          {
            key: "degree",
            header: "Degree",
            cell: (project) => (
              <span className="rounded-lg bg-gold-50 px-2.5 py-1 text-xs font-medium text-gold-800">
                {DEGREE_LABELS[project.degreeLevel]}
              </span>
            ),
          },
          {
            key: "year",
            header: "Year",
            cell: (project) => project.academicYear ?? "—",
          },
          ...(isAdmin
            ? [
                {
                  key: "supervisor",
                  header: "Supervisor",
                  cell: (project: (typeof projects)[number]) =>
                    project.supervisor ? formatSupervisorName(project.supervisor) : "—",
                },
              ]
            : []),
          {
            key: "actions",
            header: "Actions",
            align: "right" as const,
            cell: (project) => {
              const repository = githubUrl(project.githubLink);

              return (
                <div className="flex justify-end gap-2">
                  {repository && (
                    <a href={repository} target="_blank" rel="noopener noreferrer" title="Open GitHub repository" aria-label="Open GitHub repository" className={actionClass}>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  <Link href={`/spms/projects/${project.id}/edit`} title="Edit project" aria-label="Edit project" className={actionClass}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {project.documentUrl && (
                    <a href={project.documentUrl} title="Open project PDF" aria-label="Open project PDF" className={actionClass}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  <DeleteConfirm projectId={project.id} />
                </div>
              );
            },
          },
        ]}
      />
    </div>
  );
}
