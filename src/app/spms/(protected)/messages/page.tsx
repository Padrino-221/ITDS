import { AdminPageHeader } from "@/components/admin/ui";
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
        description="Email one or more active lecturers on SPMS."
      />

      <BroadcastForm lecturers={lecturers} />
    </div>
  );
}
