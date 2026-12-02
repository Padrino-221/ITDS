import { ImageUpload } from "@/components/admin/ImageUpload";
import { requireAdmin } from "@/lib/auth";
import { staffRoleLabels } from "@/lib/department-staff";
import { prisma } from "@/lib/prisma";
import { saveDepartmentStaff } from "./actions";

export default async function DepartmentStaffAdminPage() {
  await requireAdmin();
  const [staff, projects] = await Promise.all([
    prisma.departmentStaff.findMany({ include: { projects: { select: { id: true } } }, orderBy: { name: "asc" } }),
    prisma.project.findMany({
      where: { degreeLevel: "UNDERGRADUATE" },
      select: { id: true, title: true, academicYear: true },
      orderBy: [{ academicYear: "desc" }, { title: "asc" }],
    }),
  ]);
  const field = "mt-1 block w-full rounded-lg border border-forest-200 bg-white px-3 py-2";

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-forest-950">Department Staff</h1>
      {[null, ...staff].map((person) => (
        <details key={person?.id ?? "new"} open={!person} className="rounded-xl border border-forest-100 bg-white p-5">
          <summary className="cursor-pointer font-semibold text-forest-950">
            {person ? person.name + " · " + staffRoleLabels[person.role] : "Add a staff member"}
          </summary>
          <form action={saveDepartmentStaff.bind(null, person?.id ?? null)} className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium">Name
              <input name="name" required minLength={2} maxLength={160} defaultValue={person?.name} className={field} />
            </label>
            <label className="block text-sm font-medium">Role
              <select name="role" defaultValue={person?.role ?? "RESEARCH_ASSISTANT"} className={field}>
                {Object.entries(staffRoleLabels).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Biography
              <textarea name="bio" maxLength={6000} rows={5} className={field} defaultValue={person?.bio ?? ""} />
            </label>
            <ImageUpload name="photo" label="Profile photo" defaultValue={person?.photo ?? undefined} />
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-medium">Co-supervised projects</legend>
              <p className="mt-1 text-sm text-ink-soft">Select undergraduate projects for research assistants and laboratory technicians.</p>
              {projects.length === 0 ? <p className="mt-2 text-sm text-ink-soft">No undergraduate projects available.</p> : (
                <div className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-lg border border-forest-100 p-3">
                  {projects.map((project) => (
                    <label key={project.id} className="flex items-start gap-2 text-sm">
                      <input type="checkbox" name="projectIds" value={project.id} defaultChecked={person?.projects.some(({ id }) => id === project.id)} className="mt-1" />
                      <span>{project.title}{project.academicYear && " · " + project.academicYear}</span>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={person?.published} /> Show on the public website</label>
              <button type="submit" className="rounded-lg bg-forest-800 px-4 py-2 text-sm font-semibold text-white">Save profile</button>
            </div>
          </form>
        </details>
      ))}
    </div>
  );
}
