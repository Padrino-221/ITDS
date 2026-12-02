import type { DepartmentStaffRole } from "@prisma/client";

export const staffRoleLabels: Record<DepartmentStaffRole, string> = {
  RESEARCH_ASSISTANT: "Research Assistant",
  LAB_TECHNICIAN: "IT Laboratory Technician",
  DEPARTMENT_ADMINISTRATOR: "Department Administrator",
};

export const coSupervisorRoles = ["RESEARCH_ASSISTANT", "LAB_TECHNICIAN"] as const;
