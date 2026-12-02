CREATE TYPE "DepartmentStaffRole" AS ENUM ('RESEARCH_ASSISTANT', 'LAB_TECHNICIAN', 'DEPARTMENT_ADMINISTRATOR');

CREATE TABLE "DepartmentStaff" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "DepartmentStaffRole" NOT NULL,
    "bio" TEXT,
    "photo" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "DepartmentStaff_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DepartmentStaff_slug_key" ON "DepartmentStaff"("slug");

CREATE TABLE "_StaffCoSupervision" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_StaffCoSupervision_AB_pkey" PRIMARY KEY ("A", "B")
);

CREATE INDEX "_StaffCoSupervision_B_index" ON "_StaffCoSupervision"("B");
ALTER TABLE "_StaffCoSupervision" ADD CONSTRAINT "_StaffCoSupervision_A_fkey" FOREIGN KEY ("A") REFERENCES "DepartmentStaff"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_StaffCoSupervision" ADD CONSTRAINT "_StaffCoSupervision_B_fkey" FOREIGN KEY ("B") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
