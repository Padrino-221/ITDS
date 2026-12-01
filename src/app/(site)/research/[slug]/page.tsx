import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FolderOpen } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/ui";
import { cn, paragraphs } from "@/lib/utils";
import ProjectsTable from "@/components/ProjectsTable";
import {
  getResearchAreaBySlug,
  getResearchAreas,
  getProjectsByResearchArea,
} from "@/lib/data";

export const revalidate = 60;

const sentenceSegmenter = new Intl.Segmenter("en", { granularity: "sentence" });

function researchParagraphs(description: string): string[] {
  return paragraphs(description).flatMap((paragraph) => {
    if (paragraph.length <= 500) return [paragraph];

    // Legacy descriptions can contain many sentences in a single paragraph.
    const sections: string[] = [];
    let section = "";
    for (const { segment } of sentenceSegmenter.segment(paragraph)) {
      if (section.length >= 350) {
        sections.push(section.trim());
        section = "";
      }
      section += segment;
    }
    if (section.trim()) sections.push(section.trim());
    return sections;
  });
}

export async function generateStaticParams() {
  const areas = await getResearchAreas();
  return areas.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = await getResearchAreaBySlug(slug);
  if (!area) return {};
  const description = area.description.replace(/\s+/g, " ").trim();
  const summary = description.length > 160
    ? description.slice(0, 157).replace(/\s+\S*$/, "") + "…"
    : description;
  return {
    title: area.title,
    description: summary,
    alternates: { canonical: `/research/${area.slug}` },
    openGraph: {
      type: "website",
      url: `/research/${area.slug}`,
      title: `${area.title} — Research — ITDS UENR`,
      description: summary,
    },
  };
}

export default async function ResearchAreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = await getResearchAreaBySlug(slug);
  if (!area) notFound();

  const projects = await getProjectsByResearchArea(area.id);
  const description = researchParagraphs(area.description);

  return (
    <>
      <PageHeader
        title={area.title}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Research Areas", href: "/research" },
          { label: area.title },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {(description.length > 0 || area.image) && (
          <section
            className={cn(
              "grid items-start gap-8 border-b border-forest-100 pb-12",
              area.image && description.length > 0 && "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
            )}
            aria-label="Research overview"
          >
            {description.length > 0 && (
              <div className="min-w-0 max-w-[70ch]">
                <h2 className="display-heading text-2xl font-extrabold uppercase tracking-tight text-forest-950 sm:text-3xl">
                  About this area
                </h2>
                <div className="mt-4 space-y-4 leading-relaxed text-ink-soft">
                  {description.map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line wrap-break-word">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            )}
            {area.image && (
              <div className="overflow-hidden rounded-2xl border border-forest-100">
                <Image
                  src={area.image}
                  alt=""
                  width={720}
                  height={460}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="aspect-[3/2] w-full object-cover"
                />
              </div>
            )}
          </section>
        )}

        <div className={cn((description.length > 0 || area.image) && "mt-12")}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="display-heading flex items-center gap-2 text-2xl font-extrabold uppercase tracking-tight text-forest-950">
                <FolderOpen className="h-6 w-6 text-gold-500" />
                Projects in this area
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {projects.length > 0
                  ? `${projects.length} student project${projects.length === 1 ? "" : "s"} linked to ${area.title}.`
                  : `No projects have been linked to ${area.title} yet.`}
              </p>
            </div>
            <Link
              href="/research"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 transition-colors hover:text-gold-600"
            >
              <ArrowLeft className="h-4 w-4" />
              All research areas
            </Link>
          </div>

          <div className="mt-6">
            {projects.length > 0 ? (
              <ProjectsTable projects={projects} initialLevel="ALL" />
            ) : (
              <EmptyState
                title="No projects yet"
                description="Student projects linked to this research area will appear here."
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
