import { requireAuth } from "@/lib/auth";
import ChangePasswordForm from "@/components/admin/ChangePasswordForm";
import { AdminPageHeader } from "@/components/admin/ui";

export default async function ChangePasswordPage() {
  // Any authenticated staff user (ADMIN, EDITOR, LECTURER, TUTOR) can change
  // their own password. Tutors are excluded from the staff-panel (protected)
  // layout, so this page lives outside it and uses requireAuth() directly.
  await requireAuth("/staff-panel/login");

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <AdminPageHeader
        title="Change Password"
        description="Update your staff panel account password."
      />
      <div className="mt-8">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
