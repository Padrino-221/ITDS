import { AdminPageHeader, SecondaryLink } from "@/components/admin/ui";
import type { ReactNode } from "react";

export const metadata = { title: "SPMS User Manual" };

const sections = [
  { id: "account", title: "Sign in and manage your account" },
  { id: "upload", title: "Upload a project" },
  { id: "manage", title: "Find and update projects" },
  { id: "records", title: "Check academic-year records" },
  { id: "help", title: "Get help" },
] as const;

function ManualSection({ id, children }: { id: (typeof sections)[number]["id"]; children: ReactNode }) {
  const section = sections.find((item) => item.id === id)!;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-20 border-b border-forest-100 py-8 first:pt-0 last:border-0 last:pb-0 sm:py-10 lg:scroll-mt-8"
    >
      <h2 id={`${id}-heading`} className="font-display text-xl font-bold tracking-tight text-forest-950 sm:text-2xl">
        {section.title}
      </h2>
      <div className="mt-4 max-w-prose space-y-4 text-[0.9375rem] leading-7 text-ink-soft [&_strong]:text-forest-950">
        {children}
      </div>
    </section>
  );
}

export default function SpmsManualPage() {
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="SPMS User Manual"
        description="A guide for lecturers who submit and manage student projects."
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_14rem] xl:gap-8">
        <nav aria-labelledby="manual-contents" className="rounded-xl border border-forest-100 bg-white p-5 xl:sticky xl:top-8 xl:col-start-2 xl:row-start-1">
          <h2 id="manual-contents" className="font-display text-sm font-bold text-forest-950">On this page</h2>
          <ul className="mt-3 space-y-1 border-l border-forest-100">
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a className="block rounded-r-md px-3 py-2 text-sm leading-snug text-ink-soft hover:bg-forest-50 hover:text-forest-900" href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <article aria-label="Lecturer user manual" className="min-w-0 rounded-2xl border border-forest-100 bg-white px-5 py-7 sm:px-9 sm:py-10 xl:col-start-1 xl:row-start-1">
          <ManualSection id="account">
            <p>Sign in with the email address registered for your SPMS account. To set a new password when you’re signed out, choose <strong>Forgot password</strong> on the sign-in page and check your email for a reset link.</p>
            <p>While signed in, use <strong>Change Password</strong> to update your password or <strong>My Profile</strong> to edit your academic and contact details.</p>
            <div className="flex flex-wrap gap-2">
              <SecondaryLink href="/spms/profile">My Profile</SecondaryLink>
              <SecondaryLink href="/spms/change-password">Change Password</SecondaryLink>
            </div>
          </ManualSection>

          <ManualSection id="upload">
            <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-forest-800">
              <li>Open <strong>Upload New Project</strong> and enter the project topic.</li>
              <li>Select its <strong>Research Area</strong>, <strong>Programme</strong>, and <strong>Academic Year</strong>. The programme sets the degree level. Check the supervisor shown on the form.</li>
              <li>Enter the main objective, list the group members one per line, and paste the project’s GitHub repository link.</li>
              <li>If the undergraduate project has co-supervisors, select them in the <strong>Co-supervisors</strong> section.</li>
              <li>Add the PDF in <strong>Project Document</strong> and wait for <strong>Uploaded successfully</strong>. The form accepts PDF files up to 20 MB.</li>
              <li>Enter the abstract, then click <strong>Submit Project</strong>. Confirm that it appears in <strong>My Projects</strong>.</li>
            </ol>
            <SecondaryLink href="/spms/projects/new">Upload New Project</SecondaryLink>
          </ManualSection>

          <ManualSection id="manage">
            <p>Use <strong>My Projects</strong> to search for a project or filter by academic year or degree level.</p>
            <ul className="list-disc space-y-2 pl-6 marker:text-forest-600">
              <li>Use the <strong>pencil icon</strong> to edit a project. Click <strong>Update Project</strong> to save.</li>
              <li>Use the <strong>download icon</strong> to open the project PDF and the <strong>eye icon</strong> to open the GitHub repository when those files or links are available.</li>
              <li>Use the <strong>trash icon</strong> only when you intend to remove the project. Check the confirmation before proceeding.</li>
            </ul>
            <SecondaryLink href="/spms/projects">My Projects</SecondaryLink>
          </ManualSection>

          <ManualSection id="records">
            <p>On your <strong>Dashboard</strong>, find <strong>Academic Year Records</strong> to see the number of projects you supervised each year. Select a year’s count to open that year’s projects.</p>
            <SecondaryLink href="/spms/dashboard">Dashboard</SecondaryLink>
          </ManualSection>

          <ManualSection id="help">
            <p><strong>Missing project?</strong> Clear the filters in My Projects and check again. If you still can’t find it, tell support the project title and academic year.</p>
            <p><strong>Upload failed?</strong> Confirm that the file opens as a PDF and try a smaller copy if the upload still fails.</p>
            <p><strong>Can’t sign in?</strong> Use the email address registered with SPMS and check your Spam folder for the password reset message.</p>
            <p>Contact <a className="break-all font-semibold text-forest-800 underline underline-offset-2" href="mailto:itdsuenr.support@gmail.com">itdsuenr.support@gmail.com</a> if you need help. Include your SPMS email address and any error message. Keep your password and reset link private.</p>
          </ManualSection>
        </article>
      </div>
    </div>
  );
}
