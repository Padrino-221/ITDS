import Link from "next/link";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, formatDate, learnUrl } from "@/lib/utils";

export const metadata = { title: "Student Certificates" };

export default async function StudentCertificatesPage({ params }: {
  params: Promise<{ studentId: string }>;
}) {
  await requireRole(["ADMIN"], absoluteUrl("/staff-panel/login"));
  const { studentId } = await params;
  const student = await prisma.learner.findUnique({
    where: { id: studentId },
    select: {
      name: true,
      email: true,
      certificates: {
        orderBy: [{ issuedAt: "desc" }, { id: "asc" }],
        select: { id: true, certificateNo: true, issuedAt: true, subject: { select: { name: true } } },
      },
    },
  });
  if (!student) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6 sm:py-12">
      <Link href={learnUrl("/manage/students")} className="inline-flex min-h-11 items-center text-sm font-semibold text-forest-800 hover:underline">
        Back to students
      </Link>
      <AdminPageHeader title={`${student.name} · Certificates`} description={student.email} />
      <AdminCard>
        {student.certificates.length === 0 ? (
          <p className="text-sm text-ink-soft">This student has no certificates yet.</p>
        ) : (
          <ul className="divide-y divide-forest-100">
            {student.certificates.map((certificate) => (
              <li key={certificate.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="break-words font-semibold text-forest-950">{certificate.subject.name}</p>
                  <p className="mt-1 break-all font-mono text-xs text-ink-soft">{certificate.certificateNo}</p>
                  <p className="mt-1 text-sm text-ink-soft">Issued {formatDate(certificate.issuedAt)}</p>
                </div>
                <a
                  href={`/api/learn/certificate/${encodeURIComponent(certificate.id)}/pdf?copy=original`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-forest-200 px-4 py-2 text-sm font-semibold text-forest-900 hover:bg-forest-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Download original PDF
                </a>
              </li>
            ))}
          </ul>
        )}
      </AdminCard>
    </div>
  );
}
