import { coSupervisorRoles } from "@/lib/department-staff";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSpmsAuth } from "@/lib/spms-auth";
import SpmsProjectForm from "@/components/spms/ProjectForm";

export const metadata = { title: "Edit Project" };

export default async function EditSpmsProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireSpmsAuth();
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: { coSupervisors: { select: { id: true } } },
  });
  if (!project || (user.role !== "ADMIN" && project.supervisorId !== user.id)) notFound();

  const [supervisors, researchAreas, academicYears, coSupervisors] = await Promise.all([
    prisma.supervisor.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.researchArea.findMany({ orderBy: { order: "asc" } }),
    prisma.setting.findMany({
      where: { key: { startsWith: "spms_year_" } },
      orderBy: { value: "desc" },
    }),
    prisma.departmentStaff.findMany({
      where: { role: { in: [...coSupervisorRoles] } },
      select: { id: true, name: true, role: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-forest-950">Edit Project</h1>
        <p className="mt-1 text-sm text-ink-soft">Update project details and document.</p>
      </div>
      <SpmsProjectForm
        project={project}
        supervisors={supervisors}
        coSupervisors={coSupervisors}
        researchAreas={researchAreas}
        academicYears={academicYears.map((y) => y.value)}
        userRole={user.role}
        userEmail={user.email}
      />
    </div>
  );
}
