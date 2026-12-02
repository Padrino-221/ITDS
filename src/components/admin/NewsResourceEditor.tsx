"use client";

import { useState } from "react";
import type { NewsResourceLink } from "@/lib/news-resources";

const inputClass = "mt-1 w-full rounded-lg border border-forest-200 bg-white px-3 py-2 text-sm";

export function NewsResourceEditor({ initialLinks }: { initialLinks: NewsResourceLink[] }) {
  const [links, setLinks] = useState(initialLinks);
  const change = (index: number, field: keyof NewsResourceLink, value: string) => {
    setLinks((current) => current.map((link, i) => i === index ? { ...link, [field]: value } : link));
  };

  return (
    <fieldset className="space-y-3 rounded-xl border border-forest-100 p-4">
      <legend className="px-1 text-sm font-semibold text-forest-950">Resource links</legend>
      <p className="text-sm text-ink-soft">Add a title and URL for a file or related page.</p>
      <input type="hidden" name="resourceLinks" value={JSON.stringify(links)} />
      {links.map((link, index) => (
        <div key={index} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="text-sm font-medium">
            Link title
            <input required maxLength={120} value={link.title} onChange={(e) => change(index, "title", e.target.value)} className={inputClass} />
          </label>
          <label className="text-sm font-medium">
            URL
            <input required maxLength={2048} inputMode="url" value={link.url} onChange={(e) => change(index, "url", e.target.value)} className={inputClass} />
          </label>
          <button type="button" className="rounded-lg border border-forest-200 px-3 py-2 text-sm font-semibold text-forest-800" onClick={() => setLinks((current) => current.filter((_, i) => i !== index))}>
            Remove
          </button>
        </div>
      ))}
      {links.length < 12 && (
        <button type="button" className="rounded-lg bg-forest-50 px-3 py-2 text-sm font-semibold text-forest-800" onClick={() => setLinks((current) => [...current, { title: "", url: "" }])}>
          Add resource link
        </button>
      )}
    </fieldset>
  );
}
