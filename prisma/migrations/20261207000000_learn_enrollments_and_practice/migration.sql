BEGIN;

ALTER TABLE "UserProgress" ADD COLUMN "practiceResponse" TEXT;

CREATE TABLE "CourseEnrollment" (
  "learnerId" TEXT NOT NULL REFERENCES "Learner"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "subjectId" TEXT NOT NULL REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("learnerId", "subjectId")
);
CREATE INDEX "CourseEnrollment_subjectId_enrolledAt_idx" ON "CourseEnrollment"("subjectId", "enrolledAt");

INSERT INTO "CourseEnrollment" ("learnerId", "subjectId", "enrolledAt")
SELECT activity."learnerId", activity."subjectId", COALESCE(MIN(activity."happenedAt"), CURRENT_TIMESTAMP)
FROM (
  SELECT p."learnerId", t."subjectId", COALESCE(LEAST(p."completedAt", p."lastAttemptAt"), l."createdAt") AS "happenedAt"
  FROM "UserProgress" p JOIN "Lesson" l ON p."lessonId" = l.id JOIN "Topic" t ON l."topicId" = t.id
  UNION ALL
  SELECT a."learnerId", t."subjectId", a."startedAt"
  FROM "ExamAttempt" a JOIN "Exam" e ON a."examId" = e.id JOIN "Topic" t ON e."topicId" = t.id
  UNION ALL
  SELECT c."learnerId", c."subjectId", c."issuedAt" FROM "Certificate" c
) AS activity
GROUP BY activity."learnerId", activity."subjectId";

COMMIT;
