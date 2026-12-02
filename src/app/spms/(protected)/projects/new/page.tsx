import { coSupervisorRoles } from "@/lib/department-staff";
import { prisma } from "@/lib/prisma";
import { requireSpmsAuth } from "@/lib/spms-auth";
import SpmsProjectForm from "@/components/spms/ProjectForm";

export const metadata = { title: "Upload New Project" };

export default async function NewSpmsProjectPage() {
  const user = await requireSpmsAuth();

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
        <h1 className="font-display text-2xl font-extrabold text-forest-950">
          Upload New Project
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Add a student project work to the repository.
        </p>
      </div>
      <SpmsProjectForm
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
