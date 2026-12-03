import Image from "next/image";
import Link from "next/link";
import { User } from "lucide-react";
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
  bio?: string | null;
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
      bio: person.bio,
      photo: person.photo,
      href: role === "DEPARTMENT_ADMINISTRATOR" ? undefined : `/department-staff/${person.slug}`,
    }));
  const sections: { id: string; label: string; people: DirectoryMember[] }[] = [
    { id: "head-of-department", label: "Head of Department", people: headName ? [{
      id: head?.id ?? "department-head",
      name: headName,
      role: welcome.title || "Head of Department",
      bio: head?.bio,
      photo: welcome.image || head?.photo,
      href: head && `/lecturers/${head.slug}`,
    }] : [] },
    { id: "department-administrator", label: "Department Administrator", people: fromRole("DEPARTMENT_ADMINISTRATOR") },
    { id: "lecturers", label: "Lecturers", people: lecturers
      .filter(({ id }) => id !== head?.id)
      .toSorted(compareLecturerNames)
      .map((person) => ({ id: person.id, name: person.name, role: person.title, bio: person.bio, photo: person.photo, href: `/lecturers/${person.slug}` })) },
    { id: "lab-technicians", label: "Lab Technicians", people: fromRole("LAB_TECHNICIAN") },
    { id: "research-assistants", label: "Research Assistants", people: fromRole("RESEARCH_ASSISTANT") },
  ];

  return (
    <>
      <PageHeader title="Department Staff" crumbs={[{ label: "Home", href: "/" }, { label: "Staff" }]} />
      <div className="mx-auto grid max-w-7xl gap-x-6 gap-y-12 px-4 py-12 sm:grid-cols-2 min-[52rem]:grid-cols-[24rem_24rem_minmax(0,1fr)] sm:px-6 lg:px-8">
        {sections.map(({ id, label, people }) => {
          const isLeadership = id === "head-of-department" || id === "department-administrator";
          return <section key={id} id={id} className={isLeadership ? "min-w-0 scroll-mt-28" : "col-span-full min-w-0 scroll-mt-28"} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`} className={isLeadership ? "mb-5 whitespace-nowrap font-display text-[clamp(1rem,3.2vw,1.5rem)] font-bold text-forest-950" : "mb-5 font-display text-2xl font-bold text-forest-950"}>{label}</h2>
            {people.length === 0 ? <EmptyState title="No profiles listed yet" /> : (
              <div className={isLeadership ? "grid max-w-sm gap-6" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}>
                {people.map((person) => (
                  <article key={person.id} className="group flex flex-col overflow-hidden rounded-3xl border border-forest-100 bg-white transition-transform duration-300 hover:-translate-y-1">
                    <div className="relative h-64 overflow-hidden bg-forest-100">
                      {person.photo ? (
                        <Image
                          src={person.photo}
                          alt={person.name}
                          fill
                          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="font-display text-5xl font-extrabold text-forest-300">
                            {initials(person.name)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="inline-flex self-start rounded-lg bg-gold-50 px-2.5 py-1 text-xs font-semibold text-gold-700">
                        {person.role}
                      </span>
                      <h3 className="mt-3 font-display text-lg font-bold text-forest-950">{person.name}</h3>
                      {person.bio && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                          {person.bio}
                        </p>
                      )}
                      {person.href && (
                        <div className="mt-auto pt-5">
                          <Link
                            href={person.href}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-950 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-forest-800"
                          >
                            <User aria-hidden="true" className="h-4 w-4" />
                            View Profile
                          </Link>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>;
        })}
      </div>
    </>
  );
}
