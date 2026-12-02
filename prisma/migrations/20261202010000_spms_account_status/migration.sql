ALTER TABLE "Supervisor"
    ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "listPublicly" BOOLEAN NOT NULL DEFAULT false;

-- These lecturer accounts were inactive in the old department database.
UPDATE "Supervisor"
SET "active" = false, "listPublicly" = true
WHERE "id" IN ('legacy-lecturer-81', 'legacy-lecturer-115', 'legacy-lecturer-118');
