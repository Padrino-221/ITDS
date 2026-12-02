import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/ui";
import { staffRoleLabels } from "@/lib/department-staff";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";

export const metadata = { title: "Department Staff" };
export const dynamic = "force-dynamic";

export default async function DepartmentStaffPage() {
  const staff = await prisma.departmentStaff.findMany({
    where: { published: true },
    orderBy: [{ role: "asc" }, { name: "asc" }],
  });

  return (
    <>
      <PageHeader title="Department Staff" crumbs={[{ label: "Home", href: "/" }, { label: "Department Staff" }]} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {staff.length === 0 ? <EmptyState title="No department staff listed yet" /> : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {staff.map((person) => (
              <article key={person.id} className="flex flex-col rounded-2xl border border-forest-100 bg-white p-6">
                <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-forest-50 font-display text-2xl font-bold text-forest-700">
                  {person.photo ? <Image src={person.photo} alt="" fill sizes="80px" className="object-cover" /> : initials(person.name)}
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-forest-950">{person.name}</h2>
                <p className="mt-1 text-sm font-medium text-ink-soft">{staffRoleLabels[person.role]}</p>
                {person.role !== "DEPARTMENT_ADMINISTRATOR" && (
                  <Link href={`/department-staff/${person.slug}`} className="mt-5 inline-flex items-center gap-2 self-start text-sm font-bold text-gold-600 hover:underline">
                    View profile <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
