import Image from "next/image";
import { Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";
import { staffRoleLabels } from "@/lib/department-staff";
import {
  AdminPageHeader,
  DataTable,
  StatusBadge,
} from "@/components/admin/ui";
import DeleteButton from "@/components/admin/DeleteButton";
import DepartmentStaffModal from "@/components/admin/DepartmentStaffModal";
import { deleteDepartmentStaff, saveDepartmentStaff } from "./actions";

export default async function DepartmentStaffAdminPage() {
  await requireAdmin();
  const staff = await prisma.departmentStaff.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Department Staff"
        description="Create directory profiles for non-lecturing staff. Profiles are not linked to projects."
        action={<DepartmentStaffModal action={saveDepartmentStaff.bind(null, null)} />}
      />

      <DataTable
        rows={staff}
        getKey={(person) => person.id}
        emptyMessage="No staff profiles yet. Add one to show it on the public website."
        columns={[
          {
            key: "name",
            header: "Name",
            cell: (person) => (
              <div className="flex items-center gap-3">
                {person.photo ? (
                  <Image
                    src={person.photo}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-cover object-top"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-xs font-bold text-forest-600">
                    {initials(person.name)}
                  </span>
                )}
                <span className="font-semibold text-forest-900">{person.name}</span>
              </div>
            ),
          },
          {
            key: "role",
            header: "Role",
            cell: (person) => (
              <span className="text-ink-soft">{staffRoleLabels[person.role]}</span>
            ),
          },
          {
            key: "published",
            header: "Visibility",
            cell: (person) => <StatusBadge active={person.published} />,
          },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            cell: (person) => (
              <div className="flex justify-end gap-2">
                <DepartmentStaffModal
                  action={saveDepartmentStaff.bind(null, person.id)}
                  person={person}
                />
                <DeleteButton
                  action={deleteDepartmentStaff.bind(null, person.id)}
                  confirmText={`Remove ${person.name} from the staff directory? This cannot be undone.`}
                  label=""
                  className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-1.5 text-red-600 transition-colors hover:bg-red-600 hover:text-white disabled:opacity-50"
                />
              </div>
            ),
          },
        ]}
      />

      <p className="flex items-center gap-2 text-xs text-ink-soft">
        <Users aria-hidden="true" className="h-4 w-4 text-gold-600" />
        Published profiles appear on the staff directory. The department administrator is also
        featured on the About page.
      </p>
    </div>
  );
}
