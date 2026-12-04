import { ChevronDown, Mail, MailOpen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { AdminCard, AdminPageHeader, Pagination, PAGE_SIZE, SecondaryButton } from "@/components/admin/ui";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteMessage, toggleMessageRead } from "@/app/staff-panel/actions";

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);
  const [messages, total] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.contactMessage.count(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const unread = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Messages"
        description={
          unread > 0
            ? `You have ${unread} unread message(s) from the contact form.`
            : "All contact form messages."
        }
      />

      {messages.length === 0 ? (
        <AdminCard className="text-sm text-ink-soft">
          No messages yet. Messages sent from the contact page will appear here.
        </AdminCard>
      ) : (
        <div className="space-y-4">
          {messages.map((message) => (
            <details
              key={message.id}
              className={`group rounded-xl border bg-white ${
                message.read ? "border-forest-100" : "border-gold-300 ring-1 ring-gold-200"
              }`}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-6 hover:bg-forest-50 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block break-words font-display text-lg font-bold text-forest-900">{message.subject}</span>
                  <span className="mt-0.5 block text-sm text-ink-soft">
                    {message.name} · {formatDateTime(message.createdAt)}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-forest-700 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="space-y-4 border-t border-forest-100 px-6 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <a href={`mailto:${message.email}`} className="min-w-0 break-all text-sm text-forest-700 hover:underline">
                    {message.email}
                  </a>
                  <div className="flex flex-wrap gap-2">
                    <form action={toggleMessageRead.bind(null, message.id)}>
                      <SecondaryButton tone={message.read ? "default" : "gold"}>
                        {message.read ? (
                          <Mail className="h-3.5 w-3.5" />
                        ) : (
                          <MailOpen className="h-3.5 w-3.5" />
                        )}
                        {message.read ? "Mark unread" : "Mark read"}
                      </SecondaryButton>
                    </form>
                    <DeleteButton action={deleteMessage.bind(null, message.id)} label="Delete" />
                  </div>
                </div>
                <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink-soft">
                  {message.message}
                </p>
              </div>
            </details>
          ))}
          <Pagination page={safePage} totalPages={totalPages} basePath="/staff-panel/messages" />
        </div>
      )}
    </div>
  );
}
