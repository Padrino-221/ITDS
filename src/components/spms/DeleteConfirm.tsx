"use client";

import { useConfirm } from "@/components/admin/ConfirmDialog";
import { deleteSpmsProject } from "@/app/spms/(protected)/actions";
import { Trash2 } from "lucide-react";

export default function DeleteConfirm({ projectId }: { projectId: string }) {
  const { confirm } = useConfirm();

  async function handleDelete() {
    const ok = await confirm({
      title: "Delete project?",
      message:
        "This action cannot be undone. The project will be permanently removed from the system.",
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (ok) {
      await deleteSpmsProject(projectId);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      title="Delete project"
      aria-label="Delete project"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-forest-200 bg-white text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
    >
      <Trash2 className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
