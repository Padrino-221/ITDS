import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/ui";
import { getLecturers } from "@/lib/data";
import { staffRoleLabels } from "@/lib/department-staff";
import { compareLecturerNames, unadornedStaffName } from "@/lib/lecturer-order";
import { prisma } from "@/lib/prisma";
import { getWelcome } from "@/lib/settings";
import { initials, slugify } from "@/lib/utils";

export const metadata = { title: "Department Staff" };
export const dynamic = "force-dynamic";

type DirectoryMember = {
  id: string;
  name: string;
  role: string;
  photo?: string | null;
  href?: string;
};

export default async function DepartmentStaffPage() {
  const [staff, lecturers, welcome] = await Promise.all([
    prisma.departmentStaff.findMany({ where: { published: true }, orderBy: [{ name: "asc" }, { id: "asc" }] }),
    getLecturers(),
    getWelcome(),
  ]);
  const headName = welcome.name?.trim();
  const headKey = headName ? slugify(unadornedStaffName(headName)) : "";
  const head = headKey ? lecturers.find((person) => slugify(unadornedStaffName(person.name)) === headKey) : undefined;
  const fromRole = (role: keyof typeof staffRoleLabels): DirectoryMember[] => staff
    .filter((person) => person.role === role)
    .map((person) => ({
      id: person.id,
      name: person.name,
      role: staffRoleLabels[person.role],
      photo: person.photo,
      href: role === "DEPARTMENT_ADMINISTRATOR" ? undefined : `/department-staff/${person.slug}`,
    }));
  const sections: { id: string; label: string; people: DirectoryMember[] }[] = [
    { id: "head-of-department", label: "Head of Department", people: headName ? [{
      id: head?.id ?? "department-head",
      name: headName,
      role: welcome.title || "Head of Department",
      photo: welcome.image || head?.photo,
      href: head && `/lecturers/${head.slug}`,
    }] : [] },
    { id: "department-administrator", label: "Department Administrator", people: fromRole("DEPARTMENT_ADMINISTRATOR") },
    { id: "lecturers", label: "Lecturers", people: lecturers
      .filter(({ id }) => id !== head?.id)
      .toSorted(compareLecturerNames)
      .map((person) => ({ id: person.id, name: person.name, role: person.title, photo: person.photo, href: `/lecturers/${person.slug}` })) },
    { id: "lab-technicians", label: "Lab Technicians", people: fromRole("LAB_TECHNICIAN") },
    { id: "research-assistants", label: "Research Assistants", people: fromRole("RESEARCH_ASSISTANT") },
  ];

  return (
    <>
      <PageHeader title="Department Staff" crumbs={[{ label: "Home", href: "/" }, { label: "Staff" }]} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {sections.map(({ id, label, people }) => (
          <section key={id} id={id} className="scroll-mt-28" aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`} className="mb-5 font-display text-2xl font-bold text-forest-950">{label}</h2>
            {people.length === 0 ? <EmptyState title="No profiles listed yet" /> : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {people.map((person) => (
                  <article key={person.id} className="flex flex-col rounded-2xl border border-forest-100 bg-white p-6">
                    <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-forest-50 font-display text-2xl font-bold text-forest-700">
                      {person.photo ? <Image src={person.photo} alt="" fill sizes="80px" className="object-cover" /> : initials(person.name)}
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-forest-950">{person.name}</h3>
                    <p className="mt-1 text-sm font-medium text-ink-soft">{person.role}</p>
                    {person.href && (
                      <Link href={person.href} className="mt-5 inline-flex items-center gap-2 self-start text-sm font-bold text-gold-600 hover:underline">
                        View profile <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
