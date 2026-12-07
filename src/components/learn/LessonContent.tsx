import { ExternalLink, FileText } from "lucide-react";
import type { ContentBlock } from "@/lib/learn";
import CodeBlock from "@/components/learn/CodeBlock";
import YouTubeEmbed from "@/components/learn/YouTubeEmbed";

export default function LessonContent({ blocks }: { blocks: ContentBlock[] }) {
  const items = Array.isArray(blocks) ? (blocks as ContentBlock[]) : [];
  if (!items.length) {
    return <p className="text-ink-soft">No content yet.</p>;
  }
  return (
    <div className="min-w-0">
      {items.map((block, i) => {
        switch (block.type) {
          case "heading":
            return block.level === 3 ? (
              <h3
                key={i}
                className="mt-8 font-display text-lg font-extrabold text-forest-950 first:mt-0"
              >
                {block.text}
              </h3>
            ) : (
              <h2
                key={i}
                className="mt-8 font-display text-xl font-extrabold text-forest-950 first:mt-0"
              >
                {block.text}
              </h2>
            );
          case "paragraph":
            return (
              <p key={i} className="mt-3 break-words leading-relaxed text-ink first:mt-0">
                {block.text}
              </p>
            );
          case "code":
            return (
              <CodeBlock key={i} code={block.code} language={block.language} />
            );
          case "list":
            return (
              <ul key={i} className="mt-3 list-disc space-y-1.5 break-words pl-5 text-ink">
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            );
          case "pdf":
            return (
              <a
                key={i}
                href={block.url}
                target="_blank"
                rel="noreferrer"
                className="my-4 flex items-center gap-3 rounded-xl border border-forest-100 bg-white p-4 text-sm font-semibold text-forest-900 hover:border-gold-400"
              >
                <FileText aria-hidden="true" className="h-5 w-5 shrink-0 text-forest-700" />
                <span className="min-w-0 flex-1 break-words">{block.title}</span>
                <span className="inline-flex shrink-0 items-center gap-1.5">
                  <span className="sr-only sm:not-sr-only">View PDF</span>
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </a>
            );
          case "video":
            return <YouTubeEmbed key={i} url={block.url} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
