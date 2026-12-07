import { getLearnerSession } from "@/lib/learn-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const learner = await getLearnerSession();
  const subjectId = new URL(request.url).searchParams.get("subjectId");
  const enrollment = learner && subjectId ? await prisma.courseEnrollment.findUnique({
    where: { learnerId_subjectId: { learnerId: learner.id, subjectId } },
    select: { learnerId: true },
  }) : null;

  return Response.json({ signedIn: Boolean(learner), enrolled: Boolean(enrollment) }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
