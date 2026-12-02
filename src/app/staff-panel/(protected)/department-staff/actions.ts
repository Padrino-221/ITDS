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
  photo: z
    .string()
    .max(500)
    .regex(/^(?:\/(?:uploads|images)\/[\w.% -]+)?$/, "Upload a profile photo to continue."),
});

function revalidateStaff() {
  revalidatePath("/staff-panel/department-staff");
  revalidatePath("/department-staff");
  revalidatePath("/department-staff/[slug]", "page");
  revalidatePath("/about");
}

export async function saveDepartmentStaff(id: string | null, form: FormData) {
  await requireAdmin();
  const fields = staffFields.parse({
    name: form.get("name"),
    role: form.get("role"),
    bio: form.get("bio"),
    photo: form.get("photo"),
  });
  const data = {
    ...fields,
    bio: fields.bio || null,
    photo: fields.photo || null,
    published: form.get("published") === "on",
  };

  if (id) {
    await prisma.departmentStaff.update({ where: { id }, data });
  } else {
    const slug = `${slugify(fields.name) || "staff"}-${randomUUID().slice(0, 8)}`;
    await prisma.departmentStaff.create({ data: { ...data, slug } });
  }

  revalidateStaff();
}

export async function deleteDepartmentStaff(id: string) {
  await requireAdmin();
  await prisma.departmentStaff.delete({ where: { id } });
  revalidateStaff();
}
