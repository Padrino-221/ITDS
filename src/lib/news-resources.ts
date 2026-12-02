import { z } from "zod";

export const newsResourceLinksSchema = z.array(z.object({
  title: z.string().trim().min(1).max(120),
  url: z.string().trim().max(2048).refine((value) => {
    if (/^\/uploads\/[\w-]+\.[\w]+$/.test(value)) return true;
    try {
      const url = new URL(value);
      return /^https?:\/\//i.test(value) && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Use an HTTP or HTTPS link, or an existing site upload."),
})).max(12);

export type NewsResourceLink = z.infer<typeof newsResourceLinksSchema>[number];

export function getNewsResourceLinks(value: unknown): NewsResourceLink[] {
  const result = newsResourceLinksSchema.safeParse(value);
  return result.success ? result.data : [];
}
