import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Mail, FolderOpen, Sparkles } from "lucide-react";
import { Pagination } from "@/components/admin/ui";
import { DEGREE_LABELS, getLecturerBySlug, getLecturerProjectsPage } from "@/lib/data";
import { absoluteUrl, initials } from "@/lib/utils";

// Always reflect the current SPMS profile state: a profile that is incomplete
// (or no longer complete) must 404 immediately, never serve a stale render.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lecturer = await getLecturerBySlug(slug);
  if (!lecturer) return {};
  const description =
    lecturer.bio?.slice(0, 160) || `${lecturer.title} at the ITDS Department, UENR.`;
  return {
    title: `${lecturer.name} — ${lecturer.title}`,
    description,
    alternates: { canonical: `/lecturers/${lecturer.slug}` },
    openGraph: {
      type: "profile",
      title: lecturer.name,
      description,
      url: absoluteUrl(`/lecturers/${lecturer.slug}`),
      images: lecturer.photo ? [lecturer.photo] : undefined,
    },
  };
}

export default async function LecturerProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const [{ slug }, { page: requestedPage }] = await Promise.all([params, searchParams]);
  const lecturer = await getLecturerBySlug(slug);
  if (!lecturer) notFound();
  const { projects, page, totalPages } = await getLecturerProjectsPage(lecturer.id, requestedPage);

  const interests = lecturer.researchInterests
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const lecturerJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: lecturer.name,
    jobTitle: lecturer.title,
    url: absoluteUrl(`/lecturers/${lecturer.slug}`),
    email: lecturer.email ? `mailto:${lecturer.email}` : undefined,
    image: lecturer.photo ? absoluteUrl(lecturer.photo) : undefined,
    description: lecturer.bio?.slice(0, 300) ?? undefined,
    knowsAbout: interests ?? undefined,
    worksFor: {
      "@type": "CollegeOrUniversity",
      name: "Department of Information Technology and Decision Sciences, UENR",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(lecturerJsonLd) }}
      />

      <section className="border-b border-forest-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/lecturers"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-forest-700 hover:text-forest-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Lecturers
          </Link>

          <div className="grid items-start gap-10 md:grid-cols-[280px_1fr]">
            <div className="relative mx-auto w-full max-w-[280px]">
              <div className="relative h-[320px] overflow-hidden rounded-xl bg-forest-100">
                {lecturer.photo ? (
                  <Image
                    src={lecturer.photo}
                    alt={lecturer.name}
                    fill
                    priority
                    sizes="280px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="font-display text-7xl font-bold text-forest-400">
                      {initials(lecturer.name)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">
                Faculty Profile
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-forest-900 sm:text-4xl">
                {lecturer.name}
              </h1>
              <p className="mt-1 text-lg text-ink-soft">{lecturer.title}</p>

              {lecturer.bio && (
                <p className="mt-5 max-w-3xl leading-relaxed text-ink-soft">
                  {lecturer.bio}
                </p>
              )}

              <div className="mt-6 flex flex-wrap gap-2">
                {interests?.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gold-200 bg-gold-50 px-3 py-1.5 text-xs font-medium text-gold-800"
                  >
                    <Sparkles className="h-3 w-3" />
                    {interest}
                  </span>
                ))}
              </div>

              {lecturer.email && (
                <a
                  href={`mailto:${lecturer.email}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-forest-700"
                >
                  <Mail className="h-4 w-4" />
                  {lecturer.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-forest-900">
            <FolderOpen className="h-5 w-5 text-gold-600" />
            Supervised Project Works
          </h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-forest-100 bg-white">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead className="bg-forest-50 text-xs font-semibold uppercase tracking-wider text-forest-800">
                <tr>
                  <th scope="col" className="px-5 py-4">Project title</th>
                  <th scope="col" className="px-5 py-4">Degree level</th>
                  <th scope="col" className="px-5 py-4">Academic year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {projects.map((project) => (
                  <tr key={project.id} className="transition-colors hover:bg-forest-50/60">
                    <th scope="row" className="w-3/5 px-5 py-4 font-semibold text-forest-950">
                      <Link href={`/projects/${project.slug}`} className="group inline-flex items-center gap-2 hover:text-gold-600 hover:underline">
                        <span>{project.title}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                      </Link>
                    </th>
                    <td className="px-5 py-4 text-ink-soft">{DEGREE_LABELS[project.degreeLevel]}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-ink-soft">{project.academicYear ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-5">
              <Pagination page={page} totalPages={totalPages} basePath={`/lecturers/${lecturer.slug}`} />
            </div>
          )}
        </section>
      )}
    </>
  );
}
