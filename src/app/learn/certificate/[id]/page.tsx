import { notFound } from "next/navigation";
import { requireLearner } from "@/lib/learn-auth";
import { prisma } from "@/lib/prisma";
import { getContact } from "@/lib/settings";
import CertificateView from "@/components/learn/CertificateView";

export const metadata = { title: "Certificate" };

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const learner = await requireLearner();
  const { id } = await params;

  const certificate = await prisma.certificate.findUnique({
    where: { id },
    include: { subject: { select: { name: true } } },
  });

  if (!certificate || certificate.learnerId !== learner.id) {
    notFound();
  }

  const contact = await getContact();

  return (
    <CertificateView
      certificate={{
        id: certificate.id,
        certificateNo: certificate.certificateNo,
        issuedAt: certificate.issuedAt.toISOString(),
        learnerName: learner.name,
        subjectName: certificate.subject.name,
      }}
      contact={{ phone: contact.phone, email: contact.email, hours: contact.hours }}
    />
  );
}
