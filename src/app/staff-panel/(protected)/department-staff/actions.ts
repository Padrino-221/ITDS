"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

const staffFields = z.object({
  name: z.string().trim().min(2).max(160),
  role: z.enum(["RESEARCH_ASSISTANT", "LAB_TECHNICIAN", "DEPARTMENT_ADMINISTRATOR"]),
  bio: z.string().trim().max(6000),
  photo: z.string().regex(/^(?:\/uploads\/[\w.-]+)?$/),
});

export async function saveDepartmentStaff(id: string | null, form: FormData) {
  await requireAdmin();
  const fields = staffFields.parse({
    name: form.get("name"),
    role: form.get("role"),
    bio: form.get("bio"),
    photo: form.get("photo"),
  });
  const projectIds = fields.role === "DEPARTMENT_ADMINISTRATOR"
    ? []
    : [...new Set(z.array(z.string()).parse(form.getAll("projectIds")))];
  const data = {
    ...fields,
    bio: fields.bio || null,
    photo: fields.photo || null,
    published: form.get("published") === "on",
  };

  await prisma.$transaction(async (tx) => {
    const projects = await tx.project.findMany({
      where: { id: { in: projectIds }, degreeLevel: "UNDERGRADUATE" },
      select: { id: true },
    });
    if (projects.length !== projectIds.length) throw new Error("Select valid undergraduate projects.");
    if (id) {
      await tx.departmentStaff.update({ where: { id }, data: { ...data, projects: { set: projects } } });
    } else {
      const slug = `${slugify(fields.name) || "staff"}-${randomUUID().slice(0, 8)}`;
      await tx.departmentStaff.create({ data: { ...data, slug, projects: { connect: projects } } });
    }
  });

  revalidatePath("/staff-panel/department-staff");
  revalidatePath("/department-staff");
  revalidatePath("/department-staff/[slug]", "page");
  revalidatePath("/projects/[slug]", "page");
}
