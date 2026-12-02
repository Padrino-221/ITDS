UPDATE "Project"
SET "title" = upper("title"),
    "studentName" = upper("studentName"),
    "groupMembers" = upper("groupMembers")
WHERE "title" IS DISTINCT FROM upper("title")
   OR "studentName" IS DISTINCT FROM upper("studentName")
   OR "groupMembers" IS DISTINCT FROM upper("groupMembers");
