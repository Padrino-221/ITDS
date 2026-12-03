import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  Eye,
  GraduationCap,
  Award,
  Route,
  Target,
  Users,
} from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui";
import { staffRoleLabels } from "@/lib/department-staff";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";
import {
  defaultPastHeads,
  getJSONSetting,
  getStringSetting,
} from "@/lib/settings";
import type { AcronymValue, CoreValue, Highlight, PastHead } from "@/lib/settings";

const valueIcons = [Award, Route, Users, GraduationCap];

export const metadata = {
  title: "About Us",
  description:
    "Learn about the Department of Information Technology and Decision Sciences at UENR — our story, vision, mission, core values and the Student Project Management System (SPMS).",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    title: "About Us — ITDS UENR",
    description: "The story, vision, mission and values of the ITDS Department at UENR.",
  },
};

// Re-generate this page when the About settings change (on-demand ISR) and at
// most once per hour as a fallback — it reads text/images from the DB settings.
export const revalidate = 3600;

export default async function AboutPage() {
  const [story, vision, mission, coreValues, acronymValues, highlights, storyImage, spmsImage, pastHeads] =
    await Promise.all([
      getStringSetting("about_story", ""),
      getStringSetting("about_vision", ""),
      getStringSetting("about_mission", ""),
      getJSONSetting<CoreValue[]>("core_values", []),
      getJSONSetting<AcronymValue[]>("acronym_values", []),
      getJSONSetting<Highlight[]>("spms_highlights", []),
      getStringSetting("about_image_story", "/images/about/campus.jpg"),
      getStringSetting("about_image_spms", "/images/about/students.jpg"),
      getJSONSetting<PastHead[]>("past_heads", defaultPastHeads),
    ]);

  // The department administrator featured on this page comes from the same
  // staff directory that powers /department-staff, so there is one source of
  // truth for her name, photo and biography.
  const administrator = await prisma.departmentStaff.findFirst({
    where: { role: "DEPARTMENT_ADMINISTRATOR", published: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <PageHeader
        title="About Us"
        subtitle="The Department of Information Technology & Decision Sciences at the University of Energy and Natural Resources."
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      {/* Story */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Who We Are" title="A Department Built for the Digital Age" />
            <p className="mt-5 leading-relaxed text-ink-soft">{story}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-forest-100 bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                  <Eye className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-forest-900">Our Vision</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{vision}</p>
              </div>
              <div className="rounded-xl border border-forest-100 bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                  <Target className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-forest-900">Our Mission</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{mission}</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -right-4 -top-4 h-28 w-28 rounded-tr-3xl border-r-4 border-t-4 border-gold-400" />
            <div className="relative overflow-hidden rounded-xl">
              <Image
                src={storyImage}
                alt="UENR campus"
                width={720}
                height={540}
                className="h-[420px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Department administrator */}
      {administrator && (
        <section className="pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid overflow-hidden rounded-2xl border border-forest-100 bg-white lg:grid-cols-[340px_1fr]">
              <div className="relative h-80 bg-forest-100 lg:h-auto lg:min-h-[380px]">
                {administrator.photo ? (
                  <Image
                    src={administrator.photo}
                    alt={administrator.name}
                    fill
                    sizes="(min-width: 1024px) 340px, 100vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-5xl font-extrabold text-forest-300">
                    {administrator.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                  </div>
                )}
              </div>
              <div className="p-8 sm:p-10 lg:p-12">
                <span className="inline-flex rounded-lg bg-gold-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
                  {staffRoleLabels[administrator.role]}
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-forest-950 sm:text-3xl">
                  {administrator.name}
                </h2>
                <p className="mt-1 text-sm font-semibold text-forest-700">Senior Administrative Assistant</p>
                {administrator.bio && (
                  <p className="mt-5 leading-relaxed text-ink-soft">{administrator.bio}</p>
                )}
                <Link
                  href="/department-staff#department-administrator"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-forest-800 transition-colors hover:text-gold-600"
                >
                  See the department staff directory
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {pastHeads.length > 0 && (
        <section id="past-heads-of-department" aria-labelledby="past-heads-title" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <h2 id="past-heads-title" className="font-display text-2xl font-extrabold text-forest-950 sm:text-3xl">
            Past Heads of Department
          </h2>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pastHeads.map(({ name, service, photo }) => (
              <li key={JSON.stringify([name, service])} className="overflow-hidden rounded-2xl border border-forest-100 bg-white">
                <div className="relative aspect-square bg-forest-100">
                  {photo ? (
                    <Image
                      src={photo}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-display text-5xl font-extrabold text-forest-300" aria-hidden="true">
                      {initials(name)}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-forest-950">{name}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{service}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Core values */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What Guides Us"
            title="ITDS Core Values"
            align="center"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map((value, i) => {
              const Icon = valueIcons[i % valueIcons.length];
              return (
                <div
                  key={value.title}
                  className="group rounded-xl border border-forest-100 bg-paper p-6 text-center transition-all duration-300 hover:-translate-y-1"
                >
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-forest-800 text-gold-300 transition-colors group-hover:bg-gold-500 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-forest-900">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPMS highlights */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <div className="relative overflow-hidden rounded-xl">
              <Image
                src={spmsImage}
                alt="Students working"
                width={720}
                height={540}
                className="h-[420px] w-full object-cover"
              />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="The SPMS"
              title="The Student Project Management System"
              description="A comprehensive digital repository that archives and showcases every student project work — from undergraduate to PhD."
            />
            <ul className="mt-8 space-y-5">
              {highlights.map((h, i) => (
                <li key={h.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-100 font-display text-base font-bold text-gold-700">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-forest-900">{h.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{h.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ITDS acronym */}
      {acronymValues.length > 0 && (
        <section className="bg-forest-950 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="The Acronym"
              title="What “ITDS” Stands For"
              className="[&_h2]:text-white"
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {acronymValues.map((item) => (
                <div
                  key={item.letter}
                  className="flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-colors hover:border-gold-500/40"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-500 font-display text-xl font-bold text-white">
                    {item.letter}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{item.word}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-forest-200/85">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="btn-pill btn-pill-accent px-7 py-3.5 hover:-translate-y-0.5"
              >
                <Database className="h-4 w-4" />
                Explore the Project Repository
              </Link>
              <Link
                href="/about/it-society"
                className="btn-pill border border-white/25 bg-white/5 px-7 py-3.5 text-white hover:-translate-y-0.5 hover:bg-white/10"
              >
                <Users className="h-4 w-4" />
                Meet the IT Society
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
