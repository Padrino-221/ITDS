import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pagination } from "@/components/admin/ui";
import { PageHeader } from "@/components/ui";
import { staffRoleLabels } from "@/lib/department-staff";
import { prisma } from "@/lib/prisma";
import { pagination, paragraphs } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DepartmentStaffProfile({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const [{ slug }, { page: requestedPage }] = await Promise.all([params, searchParams]);
  const person = await prisma.departmentStaff.findFirst({
    where: { slug, published: true, role: { not: "DEPARTMENT_ADMINISTRATOR" } },
  });
  if (!person) notFound();

  const where = { published: true, coSupervisors: { some: { id: person.id } } };
  const total = await prisma.project.count({ where });
  const { page, totalPages, skip } = pagination(requestedPage, total, 10);
  const projects = await prisma.project.findMany({
    where, skip, take: 10,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, slug: true, title: true, academicYear: true },
  });

  return (
    <>
      <PageHeader title={person.name} subtitle={staffRoleLabels[person.role]} crumbs={[
        { label: "Home", href: "/" }, { label: "Department Staff", href: "/department-staff" }, { label: person.name },
      ]} />
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        {(person.photo || person.bio) && (
          <div className="flex flex-col items-start gap-6 sm:flex-row">
            {person.photo && <Image src={person.photo} alt={person.name} width={224} height={256} className="aspect-[7/8] rounded-2xl object-cover" />}
            {person.bio && <div className="max-w-prose space-y-4 leading-relaxed text-ink-soft">
              {paragraphs(person.bio).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>}
          </div>
        )}
        {projects.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-forest-950">Co-supervised projects</h2>
            <div className="overflow-x-auto rounded-2xl border border-forest-100 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-forest-50 text-forest-800"><tr><th scope="col" className="px-5 py-4">Project title</th><th scope="col" className="px-5 py-4">Academic year</th></tr></thead>
                <tbody className="divide-y divide-forest-100">
                  {projects.map((project) => <tr key={project.id}>
                    <th scope="row" className="px-5 py-4 font-semibold text-forest-950">
                      <Link href={`/projects/${project.slug}`} className="hover:text-gold-600 hover:underline">{project.title}</Link>
                    </th>
                    <td className="whitespace-nowrap px-5 py-4 text-ink-soft">{project.academicYear ?? "—"}</td>
                  </tr>)}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} basePath={`/department-staff/${person.slug}`} />
          </section>
        )}
      </div>
    </>
  );
}
