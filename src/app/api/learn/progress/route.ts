import { NextResponse } from "next/server";
import { getLearnerSession } from "@/lib/learn-auth";
import { prisma } from "@/lib/prisma";
import { getCompletedLessonIds } from "@/lib/learn";

export const dynamic = "force-dynamic";

/** Completed lesson ids for the signed-in learner (empty when anonymous). */
export async function GET(request: Request) {
  const learner = await getLearnerSession();
  if (!learner) {
    return NextResponse.json({ completedIds: [] }, { headers: { "Cache-Control": "no-store" } });
  }
  const lessonId = new URL(request.url).searchParams.get("lessonId");
  const [completedIds, progress] = await Promise.all([
    getCompletedLessonIds(learner.id),
    lessonId ? prisma.userProgress.findUnique({
      where: { learnerId_lessonId: { learnerId: learner.id, lessonId } },
      select: { attemptCount: true, practiceResponse: true },
    }) : null,
  ]);
  return NextResponse.json(
    { completedIds: [...completedIds], quizSubmitted: Boolean(progress?.attemptCount), practiceSubmitted: Boolean(progress?.practiceResponse) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
