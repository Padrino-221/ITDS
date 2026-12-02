import { AdminCard, AdminPageHeader } from "@/components/admin/ui";
import BroadcastForm from "@/components/spms/BroadcastForm";
import { formatSupervisorName } from "@/lib/data";
import { compareLecturerNames } from "@/lib/lecturer-order";
import { prisma } from "@/lib/prisma";
import { requireSpmsAdmin } from "@/lib/spms-auth";

export const metadata = { title: "Message Lecturers" };

export default async function SpmsMessagesPage() {
  await requireSpmsAdmin();

  const rawLecturers = await prisma.supervisor.findMany({
    where: { role: "LECTURER", active: true },
    select: { id: true, name: true, userTitle: true, email: true },
  });

  const lecturers = rawLecturers
    .map((lecturer) => ({
      id: lecturer.id,
      name: formatSupervisorName(lecturer),
      email: lecturer.email,
    }))
    .sort(compareLecturerNames);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Message Lecturers"
        description="Send an email announcement to all active lecturers on SPMS."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AdminCard title="Compose Email">
            <BroadcastForm recipientCount={lecturers.length} />
          </AdminCard>
        </div>

        <AdminCard title={`Recipients (${lecturers.length})`}>
          {lecturers.length === 0 ? (
            <p className="text-sm text-ink-soft">No active lecturers found.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-forest-50 overflow-y-auto">
              {lecturers.map((lecturer) => (
                <li key={lecturer.id} className="py-2.5">
                  <p className="text-sm font-medium text-forest-950">{lecturer.name}</p>
                  <p className="truncate text-xs text-ink-soft">{lecturer.email}</p>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
