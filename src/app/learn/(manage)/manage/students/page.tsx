import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, learnUrl } from "@/lib/utils";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";

const pageSize = 25;

export default async function LearnStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; page?: string }>;
}) {
  await requireRole(["ADMIN"], absoluteUrl("/staff-panel/login"));
  const params = await searchParams;
  const courses = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, _count: { select: { enrollments: true } } },
  });
  const course = courses.find(({ id }) => id === params.course);
  const where = course ? { enrollments: { some: { subjectId: course.id } } } : {};
  const total = await prisma.learner.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1));
  const students = await prisma.learner.findMany({
    where,
    orderBy: [{ name: "asc" }, { id: "asc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      id: true, name: true, email: true,
      _count: { select: { certificates: true } },
      enrollments: {
        orderBy: { subject: { name: "asc" } },
        select: { subject: { select: { id: true, name: true } } },
      },
    },
  });

  function pageLink(target: number) {
    const query = new URLSearchParams({ page: String(target) });
    if (course) query.set("course", course.id);
    return learnUrl(`/manage/students?${query}`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <AdminPageHeader
        title="Students and course enrollments"
        description={`${total} ${total === 1 ? "student" : "students"}${course ? ` enrolled in ${course.name}` : " registered"}`}
        action={<Link className="text-sm font-bold text-forest-800 hover:underline" href={learnUrl("/manage")}>Courses &amp; topics</Link>}
      />
      <AdminCard>
        <form action={learnUrl("/manage/students")} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1.5 text-sm font-medium text-ink">
            Course
            <select name="course" defaultValue={course?.id ?? ""} className="rounded-lg border border-forest-200 bg-white px-3 py-2.5">
              <option value="">All students</option>
              {courses.map(({ id, name, _count }) => <option key={id} value={id}>{name} ({_count.enrollments})</option>)}
            </select>
          </label>
          <button className="rounded-lg bg-forest-950 px-4 py-2.5 text-sm font-bold text-white hover:bg-forest-800">Filter</button>
        </form>
      </AdminCard>

      <AdminCard>
        {students.length === 0 ? <p className="text-sm text-ink-soft">No students found.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-forest-100 bg-forest-50 text-forest-900">
                <tr>
                  <th scope="col" className="px-4 py-3">Student</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Enrolled courses</th>
                  <th scope="col" className="px-4 py-3">Certificates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {students.map((student) => (
                  <tr key={student.id}>
                    <th scope="row" className="px-4 py-3 font-semibold text-forest-950">{student.name}</th>
                    <td className="px-4 py-3 text-ink-soft">{student.email}</td>
                    <td className="px-4 py-3 text-ink-soft">
                      {student.enrollments.map(({ subject }) => subject.name).join(", ") || "No enrollments"}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={learnUrl(`/manage/students/${encodeURIComponent(student.id)}/certificates`)} className="font-semibold text-forest-800 underline underline-offset-2" aria-label={`View certificates for ${student.name}`}>
                        View ({student._count.certificates})
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pageCount > 1 && (
          <nav aria-label="Student pages" className="mt-5 flex flex-wrap items-center gap-4 text-sm text-ink-soft">
            {page > 1 && <Link className="font-semibold text-forest-800 hover:underline" href={pageLink(page - 1)}>Previous</Link>}
            <span>Page {page} of {pageCount}</span>
            {page < pageCount && <Link className="font-semibold text-forest-800 hover:underline" href={pageLink(page + 1)}>Next</Link>}
          </nav>
        )}
      </AdminCard>
    </div>
  );
}
