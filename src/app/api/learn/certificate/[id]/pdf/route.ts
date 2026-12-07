import { getSession } from "@/lib/auth";
import { renderCertificatePdf } from "@/lib/certificate-pdf";
import { getLearnerSession } from "@/lib/learn-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const original = new URL(request.url).searchParams.get("copy") === "original";
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  let learnerId: string | undefined;

  if (original) {
    const staff = await getSession();
    if (staff?.role !== "ADMIN") return new Response("Administrator access required.", { status: 403, headers });
  } else {
    const learner = await getLearnerSession();
    if (!learner) return new Response("Sign in to download your certificate.", { status: 401, headers });
    learnerId = learner.id;
  }

  const { id } = await params;
  const certificate = await prisma.certificate.findFirst({
    where: original ? { id } : { id, learnerId },
    select: {
      certificateNo: true,
      issuedAt: true,
      learner: { select: { name: true } },
      subject: { select: { name: true } },
    },
  });
  if (!certificate) return new Response("Certificate not found.", { status: 404, headers });

  const pdf = await renderCertificatePdf({
    certificateNo: certificate.certificateNo,
    issuedAt: certificate.issuedAt,
    learnerName: certificate.learner.name,
    subjectName: certificate.subject.name,
  }, !original);
  const number = certificate.certificateNo.replace(/[^a-zA-Z0-9_-]/g, "-");
  return new Response(pdf, {
    headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="ITDS-Certificate-${number}${original ? "-Original" : ""}.pdf"`,
    },
  });
}
