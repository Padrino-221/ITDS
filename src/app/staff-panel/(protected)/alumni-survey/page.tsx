import { prisma } from "@/lib/prisma";
import {
  AdminCard,
  AdminPageHeader,
  Pagination,
} from "@/components/admin/ui";
import AlumniSurveyCard from "@/components/admin/AlumniSurveyCard";
import AlumniSurveyExport from "@/components/admin/AlumniSurveyExport";

const SURVEY_PAGE_SIZE = 10;

export default async function AdminAlumniSurveyPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const [responses, total, aggregates] = await Promise.all([
    prisma.alumniSurveyResponse.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * SURVEY_PAGE_SIZE,
      take: SURVEY_PAGE_SIZE,
    }),
    prisma.alumniSurveyResponse.count(),
    prisma.alumniSurveyResponse.aggregate({
      _avg: {
        preparationRating: true,
        curriculumRating: true,
        recommendRating: true,
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / SURVEY_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const unread = responses.filter((r) => !r.read).length;
  const avg = (n: number | null | undefined) => (n ? n.toFixed(1) : "—");

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Alumni Survey"
        description={
          total > 0
            ? `${total} response${total === 1 ? "" : "s"} received${unread > 0 ? ` · ${unread} unread on this page` : ""}.`
            : "Responses submitted through the alumni survey form."
        }
        action={total > 0 ? <AlumniSurveyExport /> : undefined}
      />

      {total > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <AdminCard>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Avg. career preparation
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-forest-950">
              {avg(aggregates._avg.preparationRating)}
            </p>
          </AdminCard>
          <AdminCard>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Avg. curriculum rating
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-forest-950">
              {avg(aggregates._avg.curriculumRating)}
            </p>
          </AdminCard>
          <AdminCard>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Avg. recommend score
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-forest-950">
              {avg(aggregates._avg.recommendRating)}
            </p>
          </AdminCard>
        </div>
      )}

      {responses.length === 0 ? (
        <AdminCard className="text-sm text-ink-soft">
          No responses yet. Submissions from the alumni survey page will appear here.
        </AdminCard>
      ) : (
        <div className="space-y-4">
          {responses.map((r) => (
            <AlumniSurveyCard key={r.id} response={r} />
          ))}
          <Pagination
            page={safePage}
            totalPages={totalPages}
            basePath="/staff-panel/alumni-survey"
          />
        </div>
      )}
    </div>
  );
}
