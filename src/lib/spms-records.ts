export const UNRECORDED = "unrecorded";

export function recordsHref(path: string, filters: Record<string, string | undefined>) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value) query.set(name, value);
  }
  return query.size ? `${path}?${query}` : path;
}
