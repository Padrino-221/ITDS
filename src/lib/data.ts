import { cache } from "react";
import type { DegreeLevel, Supervisor } from "@prisma/client";
import { pagination } from "./utils";
import { prisma } from "./prisma";
import { compareLecturerNames } from "./lecturer-order";

export const DEGREE_LABELS: Record<DegreeLevel, string> = {
  UNDERGRADUATE: "Undergraduate",
  DIPLOMA: "Diploma",
  MSC: "MSc",
  MPHIL: "MPhil",
  PHD: "PhD",
};

export const DEGREE_ORDER: DegreeLevel[] = [
  "UNDERGRADUATE",
  "DIPLOMA",
  "MSC",
  "MPHIL",
  "PHD",
];

/**
 * The programmes students are enrolled in, offered in the SPMS project form.
 * Each programme implies its degree level. (The `Program` table holds the
 * public /programs category pages, not these enrolment programmes.)
 */
export const SPMS_PROGRAMS: Array<{ title: string; degreeLevel: DegreeLevel }> = [
  { title: "BSc Information Technology", degreeLevel: "UNDERGRADUATE" },
  { title: "Diploma Information Technology", degreeLevel: "DIPLOMA" },
  { title: "MSc Information Technology", degreeLevel: "MSC" },
  { title: "MPhil Information Technology", degreeLevel: "MPHIL" },
  { title: "PhD Information Technology", degreeLevel: "PHD" },
];

export const getPrograms = cache(async () =>
  prisma.program.findMany({
    where: { published: true },
    orderBy: { createdAt: "asc" },
  })
);

export const getProgramBySlug = cache(async (slug: string) =>
  prisma.program.findFirst({
    where: { slug, published: true },
  })
);

export const getProgramByLevel = cache(async (degreeLevel: DegreeLevel) =>
  prisma.program.findUnique({
    where: { degreeLevel },
  })
);

export const getNewsPosts = cache(async (limit?: number) =>
  prisma.newsPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    ...(limit ? { take: limit } : {}),
  })
);

export async function getNewsPage(category: string | undefined, requestedPage: string | string[] | undefined) {
  const where = { published: true, category };
  const pageSize = 9;
  const total = await prisma.newsPost.count({ where });
  const { page, totalPages, skip } = pagination(requestedPage, total, pageSize);
  const posts = await prisma.newsPost.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    skip,
    take: pageSize,
  });
  return { posts, page, totalPages };
}

export const getNewsBySlug = cache(async (slug: string) =>
  prisma.newsPost.findFirst({
    where: { slug, published: true },
  })
);

export const getNewsCategories = cache(async (): Promise<string[]> => {
  const posts = await prisma.newsPost.findMany({
    where: { published: true },
    select: { category: true },
  });
  return Array.from(new Set(posts.map((p) => p.category))).sort();
});

export const getProjects = cache(async (level?: DegreeLevel | "ALL", limit?: number) =>
  prisma.project.findMany({
    where: {
      published: true,
      ...(level && level !== "ALL" ? { degreeLevel: level } : {}),
    },
    omit: { documentUrl: true, documentName: true, githubLink: true },
    include: { supervisor: { select: { name: true, userTitle: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    ...(limit ? { take: limit } : {}),
  })
);

export const getProjectBySlug = cache(async (slug: string) =>
  prisma.project.findFirst({
    where: { slug, published: true },
    omit: { documentUrl: true, documentName: true, githubLink: true },
    include: {
      supervisor: { select: { name: true, userTitle: true, slug: true, profilePhoto: true, about: true, listPublicly: true } },
      coSupervisors: {
        where: { published: true, role: { not: "DEPARTMENT_ADMINISTRATOR" } },
        select: { id: true, name: true, slug: true },
        orderBy: { name: "asc" },
      },
    },
  })
);

export type PublicLecturer = {
  id: string;
  slug: string;
  name: string;
  title: string;
  photo: string | null;
  bio: string | null;
  email: string | null;
  researchInterests: string | null;
  _count: { projects: number };
};

/**
 * Display name for a supervisor: the honorific (Mr., Dr., Prof.…) belongs to
 * the name. Guards against doubling when the stored name already starts with
 * the title.
 */
export function formatSupervisorName(
  supervisor: Pick<Supervisor, "name" | "userTitle">
): string {
  const rawName = supervisor.name?.trim() ?? "";
  const prefix = supervisor.userTitle?.trim() ?? "";
  return prefix && !rawName.toLowerCase().startsWith(prefix.toLowerCase())
    ? `${prefix} ${rawName}`.trim()
    : rawName;
}

/**
 * A supervisor whose SPMS profile is complete enough to be shown publicly
 * (same bar the /lecturers pages use: photo + bio).
 */
export function isPublicLecturerProfile(
  supervisor: Pick<Supervisor, "slug" | "profilePhoto" | "about" | "listPublicly">
): boolean {
  return Boolean(supervisor.slug && (supervisor.listPublicly || (supervisor.profilePhoto && supervisor.about)));
}

/**
 * Shape a Supervisor record for the public /lecturers pages. A supervisor's
 * profile is "complete" (and shown publicly) only when both a photo and a bio
 * have been provided via the SPMS profile form.
 */
export function toPublicLecturer(
  supervisor: Supervisor & {
    _count?: { projects: number };
  }
): PublicLecturer {
  const interests = [supervisor.researchArea1, supervisor.researchArea2]
    .filter(Boolean)
    .join(", ");
  return {
    id: supervisor.id,
    slug: supervisor.slug,
    name: formatSupervisorName(supervisor),
    title: supervisor.jobRank?.trim() || "Lecturer",
    photo: supervisor.profilePhoto,
    bio: supervisor.about,
    email: supervisor.profilePhoto && supervisor.about && !supervisor.listPublicly ? supervisor.email : null,
    researchInterests: interests || null,
    _count: {
      projects: supervisor._count?.projects ?? 0,
    },
  };
}

const publicLecturerWhere = {
  slug: { not: "" },
  OR: [
    { listPublicly: true },
    { profilePhoto: { not: null }, about: { not: null } },
  ],
};

export const getLecturers = cache(async (): Promise<PublicLecturer[]> => {
  const supervisors = await prisma.supervisor.findMany({
    where: publicLecturerWhere,
    orderBy: { name: "asc" },
    include: { _count: { select: { projects: { where: { published: true } } } } },
  });
  return supervisors.map(toPublicLecturer);
});

/**
 * Fetch all SPMS supervisors formatted with their honorific title and sorted
 * consistently (Prof -> Dr. -> other titles/names alphabetically).
 */
export async function getSortedSupervisorOptions(): Promise<{ id: string; name: string }[]> {
  const supervisors = await prisma.supervisor.findMany({
    select: { id: true, name: true, userTitle: true },
  });
  return supervisors
    .map((person) => ({ id: person.id, name: formatSupervisorName(person) }))
    .sort(compareLecturerNames);
}

export const getLecturerBySlug = cache(async (slug: string): Promise<PublicLecturer | null> => {
  const supervisor = await prisma.supervisor.findUnique({
    where: {
      slug,
      OR: publicLecturerWhere.OR,
    },
  });
  return supervisor ? toPublicLecturer(supervisor) : null;
});

export function getLecturerProjectsPage(supervisorId: string, requestedPage: string | string[] | undefined) {
  return getPublishedProjectsPage({ supervisorId }, requestedPage);
}

export function getProgrammeProjectsPage(degreeLevel: DegreeLevel, requestedPage: string | string[] | undefined) {
  return getPublishedProjectsPage({ degreeLevel }, requestedPage);
}

async function getPublishedProjectsPage(filter: { supervisorId: string } | { degreeLevel: DegreeLevel }, requestedPage: string | string[] | undefined) {
  const where = { ...filter, published: true };
  const pageSize = 10;
  const total = await prisma.project.count({ where });
  const { page, totalPages, skip } = pagination(requestedPage, total, pageSize);
  const projects = await prisma.project.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, slug: true, title: true, degreeLevel: true, academicYear: true },
    skip,
    take: pageSize,
  });
  return { projects, page, totalPages };
}

export const getResearchAreas = cache(async () =>
  prisma.researchArea.findMany({ orderBy: { order: "asc" } })
);

export const getResearchAreaBySlug = cache(async (slug: string) =>
  prisma.researchArea.findUnique({ where: { slug } })
);

export const getProjectsByResearchArea = cache(async (researchAreaId: string) =>
  prisma.project.findMany({
    where: { published: true, researchAreaId },
    omit: { documentUrl: true, documentName: true, githubLink: true },
    include: { supervisor: { select: { name: true, userTitle: true } } },
    orderBy: { createdAt: "desc" },
  })
);

export const getGallery = cache(async () =>
  prisma.galleryImage.findMany({ orderBy: { order: "asc" } })
);

// ---------------------------------------------------------------------------
// IT Society — student leadership (executives grouped by academic year)
// ---------------------------------------------------------------------------

export type PublicExecutive = {
  id: string;
  name: string;
  position: string;
  photoUrl: string | null;
  ordering: number;
  academicYearId: string;
  academicYear: { id: string; year: string };
};

export const getAcademicYears = cache(async () =>
  prisma.academicYear.findMany({
    orderBy: { year: "desc" },
    select: { id: true, year: true, active: true },
  })
);

export const getStudentExecutives = cache(async (): Promise<PublicExecutive[]> => {
  const years = await prisma.academicYear.findMany({
    orderBy: { year: "desc" },
    include: {
      executives: {
        orderBy: [{ ordering: "asc" }, { name: "asc" }],
      },
    },
  });
  return years.flatMap((y) =>
    y.executives.map((e) => ({
      id: e.id,
      name: e.name,
      position: e.position,
      photoUrl: e.photoUrl,
      ordering: e.ordering,
      academicYearId: e.academicYearId,
      academicYear: { id: y.id, year: y.year },
    }))
  );
});
