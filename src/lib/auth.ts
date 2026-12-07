import { SignJWT, jwtVerify } from "jose";
import { compare, hash } from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { learnUrl, LEARN_URL, SITE_URL } from "./utils";

const COOKIE_NAME = "itds_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

const secret = () =>
  new TextEncoder().encode(
    process.env.AUTH_SECRET ?? "itds-dev-secret-change-me-in-production"
  );

/**
 * The registrable domain (e.g. ".itdsuenr.com") a session cookie is scoped
 * to, so a single sign-in carries across the main site and the /learn
 * subdomain. The domain is resolved from the *actual request host* (not the
 * configured SITE_URL) so host-only cookies are kept on hosts that are not on
 * the registered domain — e.g. Vercel preview hosts where a `.itdsuenr.com`
 * domain would silently break sessions and every authenticated call.
 *
 * Only applied behind HTTPS — local development over plain HTTP keeps a
 * host-only cookie (".localhost" would never match).
 *
 * Shared by the staff session cookie (auth.ts) and the learner session
 * cookie (learn-auth.ts).
 */
export async function cookieDomain(): Promise<string> {
  const host = (await headers()).get("x-forwarded-host") ?? (await headers()).get("host");
  if (!host) return "";
  const hostname = host.replace(/^www\./i, "").split(":")[0].toLowerCase();
  const strip = (h: string) => h.replace(/^www\./i, "").toLowerCase();
  const main = strip(new URL(SITE_URL).hostname);
  const learn = strip(new URL(LEARN_URL).hostname);
  const match = [main, learn].find(
    (d) => d && (hostname === d || hostname.endsWith(`.${d}`))
  );
  return match ? `.${match}` : "";
}

export type SessionRole = "ADMIN" | "EDITOR" | "LECTURER" | "TUTOR";

export const LEARN_AUTHOR_ROLES: readonly SessionRole[] = ["ADMIN", "LECTURER", "TUTOR"];

export function isAuthorOnlyRole(role: SessionRole): boolean {
  return role === "LECTURER" || role === "TUTOR";
}

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: SessionRole;
};

const VALID_ROLES: SessionRole[] = ["ADMIN", "EDITOR", "LECTURER", "TUTOR"];

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function verifyPassword(password: string, hashValue: string): Promise<boolean> {
  return compare(password, hashValue);
}

export async function createSession(user: SessionUser): Promise<void> {
  const token = await new SignJWT({
    name: user.name,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secret());

  const cookieStore = await cookies();
  // Only mark the cookie as secure when the site is actually served over
  // HTTPS (e.g. behind a reverse proxy / on Vercel), so local testing with
  // `npm start` over plain HTTP still works.
  const proto = (await headers()).get("x-forwarded-proto") ?? "http";
  const domain = proto === "https" ? await cookieDomain() : "";
  const attrs: Record<string, string | number | boolean> = {
    httpOnly: true,
    sameSite: "lax",
    secure: proto === "https",
    maxAge: MAX_AGE_SECONDS,
    path: "/",
  };
  if (domain) attrs.domain = domain;
  cookieStore.set(COOKIE_NAME, token, attrs);
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const proto = (await headers()).get("x-forwarded-proto") ?? "http";
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: proto === "https",
    maxAge: 0,
    path: "/",
    ...(proto === "https" ? { domain: await cookieDomain() } : {}),
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || typeof payload.name !== "string" || typeof payload.email !== "string") {
      return null;
    }
    const role = payload.role as SessionRole;
    if (!VALID_ROLES.includes(role)) return null;
    const [inactiveSupervisor, staff] = await Promise.all([
      prisma.supervisor.findFirst({
        where: { active: false, OR: [{ id: payload.sub }, { email: payload.email }] },
        select: { id: true },
      }),
      prisma.user.findUnique({ where: { id: payload.sub }, select: { role: true } }),
    ]);
    if (inactiveSupervisor) return null;
    if ((role === "TUTOR" || staff?.role === "TUTOR") && role !== staff?.role) return null;
    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role,
    };
  } catch {
    return null;
  }
}

/** Guard for any signed-in user. Redirects to the given login page. */
export async function requireAuth(redirectTo = "/staff-panel/login"): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect(redirectTo);
  return user;
}

/** Guard for ADMIN role only (e.g. user management). */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth();
  if (user.role !== "ADMIN") redirect("/staff-panel");
  return user;
}

/**
 * Guard for any of the given roles. Unauthenticated users are sent to
 * `loginPath`; authenticated users without a matching role are sent home.
 */
export async function requireRole(
  roles: readonly SessionRole[],
  loginPath = "/staff-panel/login"
): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect(loginPath);
  if (!roles.includes(user.role)) {
    redirect(isAuthorOnlyRole(user.role) ? learnAuthorUrl() : "/staff-panel");
  }
  return user;
}

export function learnAuthorUrl(): string {
  return new URL(learnUrl("/author"), LEARN_URL).href;
}

export function requireCmsEditor() {
  return requireRole(["ADMIN", "EDITOR"]);
}

/**
 * Resolve a signed-in session user to a valid `User.id` that can be used as
 * the author of e-learning lessons.
 *
 * Lecturers can sign in either through the Staff Panel `User` table (the
 * seeded `lecturer@itds.uenr.edu.gh` account) or through the SPMS
 * `Supervisor` table (e.g. `spms-lecturer@itds.uenr.edu.gh`). In the latter
 * case the session `id` is a `Supervisor.id`, which is *not* a valid foreign
 * key into `Lesson.authorId` (which references `User.id`).
 *
 * This helper finds (or creates, on demand) a matching `User` row keyed by
 * the session user's email, so lesson authoring always writes a valid
 * `User.id` without changing the session identity (which SPMS features
 * still rely on).
 */
export async function resolveAuthorUserId(user: SessionUser): Promise<string> {
  const existing = await prisma.user.findUnique({
    where: { email: user.email.toLowerCase() },
    select: { id: true },
  });
  if (existing) return existing.id;
  if (user.role === "TUTOR") throw new Error("Tutor account not found.");

  // No User row yet — this is a supervisor logging in as a lecturer.
  // Create a matching User so the lesson FK is satisfied. The password hash
  // is a placeholder: supervisors authenticate via the Supervisor table and
  // the e-learning system only needs the User row for authorship, not for
  // login.
  const placeholderHash = await hashPassword("placeholder-author-account");
  const created = await prisma.user.create({
    data: {
      name: user.name,
      email: user.email.toLowerCase(),
      passwordHash: placeholderHash,
      role: "LECTURER",
    },
  });
  return created.id;
}

export async function authenticate(
  email: string,
  password: string
): Promise<SessionUser | null> {
  const normalizedEmail = email.toLowerCase();
  const [user, supervisor] = await Promise.all([
    prisma.user.findUnique({ where: { email: normalizedEmail } }),
    prisma.supervisor.findUnique({ where: { email: normalizedEmail } }),
  ]);
  if (supervisor && !supervisor.active) return null;

  if (user) {
    const inactiveAccount = await prisma.supervisor.findUnique({
      where: { id: user.id },
      select: { active: true },
    });
    if (inactiveAccount?.active === false) return null;
    const ok = await verifyPassword(password, user.passwordHash);
    if (ok) return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  if (supervisor) {
    const ok = await verifyPassword(password, supervisor.passwordHash);
    if (ok) {
      return {
        id: supervisor.id,
        name: supervisor.name,
        email: supervisor.email,
        role: "LECTURER",
      };
    }
  }

  return null;
}
