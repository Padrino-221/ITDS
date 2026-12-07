import Link from "next/link";
import { Award, ArrowLeft, ChevronRight } from "lucide-react";
import { requireLearner } from "@/lib/learn-auth";
import { prisma } from "@/lib/prisma";
import { formatDate, learnUrl } from "@/lib/utils";

export const metadata = { title: "My Certificates" };

export default async function CertificatesPage() {
  const learner = await requireLearner();

  const certificates = await prisma.certificate.findMany({
    where: { learnerId: learner.id },
    include: { subject: { select: { name: true } } },
    orderBy: { issuedAt: "desc" },
  });

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href={learnUrl("/")} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-800 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to courses
      </Link>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">My certificates</h1>
      {certificates.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-forest-200 bg-white p-6">
          <p className="font-display text-lg font-bold text-forest-900">No certificates yet</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">Complete a course’s lessons and pass its required exams to earn a certificate.</p>
          <Link href={learnUrl("/")} className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-forest-900 underline underline-offset-2">Browse courses</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {certificates.map((certificate) => (
            <li key={certificate.id}>
              <Link href={learnUrl(`/certificate/${certificate.id}`)} className="flex items-center gap-3 rounded-xl border border-forest-100 bg-white p-4 transition-colors hover:border-forest-300 hover:bg-forest-50 sm:gap-4 sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold-50 text-gold-700">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-display font-bold text-forest-950">{certificate.subject.name}</span>
                  <span className="mt-1 block text-sm text-ink-soft">Issued <time dateTime={certificate.issuedAt.toISOString()}>{formatDate(certificate.issuedAt)}</time></span>
                  <span className="mt-1 block break-all font-mono text-xs text-ink-soft">{certificate.certificateNo}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
