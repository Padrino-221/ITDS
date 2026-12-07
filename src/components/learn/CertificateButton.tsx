"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Loader2 } from "lucide-react";
import { learnUrl } from "@/lib/utils";
import { claimCertificate } from "@/app/learn/actions";
import { PrimaryButton, PrimaryLink } from "@/components/admin/ui";
import CertificatePrintHelp, { type CertificateContact } from "./CertificatePrintHelp";

type EligibilityResult = {
  eligible: boolean;
  hasCertificate: boolean;
  certificate?: { id: string } | null;
  reason?: string;
  completed?: number;
  total?: number;
  examsPassed?: number;
  examsTotal?: number;
  needsAuth?: boolean;
};

export default function CertificateButton({
  subjectId,
  subjectName,
  contact,
}: {
  subjectId: string;
  subjectName: string;
  contact: CertificateContact;
}) {
  const router = useRouter();
  const [eligibility, setEligibility] = useState<EligibilityResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEligibility = useCallback(async () => {
    try {
      const res = await fetch(`/api/learn/certificate/check?subjectId=${encodeURIComponent(subjectId)}`, { cache: "no-store" });
      if (res.status === 401) {
        setEligibility({ eligible: false, hasCertificate: false, needsAuth: true });
        return;
      }
      if (!res.ok) throw new Error("Eligibility unavailable");
      setEligibility(await res.json());
    } catch {
      setEligibility({
        eligible: false,
        hasCertificate: false,
        reason: "Failed to check eligibility.",
      });
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  // Check automatically so learners see their status without an extra click.
  useEffect(() => {
    // fetchEligibility() only calls setState after its awaited fetch resolves,
    // so nothing is set synchronously — the rule can't prove that statically.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchEligibility();
  }, [fetchEligibility]);

  function recheck() {
    setLoading(true);
    fetchEligibility();
  }

  async function handleClaim() {
    setClaiming(true);
    setError(null);
    try {
      const result = await claimCertificate(subjectId);
      if (result.ok) {
        router.push(learnUrl(`/certificate/${result.id}`));
      } else {
        setError(result.error);
        fetchEligibility();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setClaiming(false);
    }
  }

  return (
    <section aria-label="Course certificate">
      <div className="rounded-2xl border border-forest-100 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-700">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold text-forest-950">Course certificate</h2>
            <p className="mt-1 break-words text-sm leading-relaxed text-ink-soft">
              Complete the lessons and pass the required exams in {subjectName} to earn a free certificate.
            </p>
          </div>
        </div>

        {loading ? (
          <p role="status" className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your progress…
          </p>
        ) : eligibility && (
          <div className="mt-4">
            {eligibility.needsAuth ? (
              <PrimaryLink href={learnUrl("/account/signin")} className="min-h-11 w-full justify-center sm:w-auto">Sign in to earn a certificate</PrimaryLink>
            ) : eligibility.hasCertificate && eligibility.certificate ? (
              <PrimaryLink href={learnUrl(`/certificate/${eligibility.certificate.id}`)} className="min-h-11 w-full justify-center sm:w-auto">View certificate</PrimaryLink>
            ) : eligibility.eligible ? (
              <PrimaryButton type="button" onClick={handleClaim} pending={claiming} className="min-h-11 w-full sm:w-auto">
                {claiming ? "Issuing certificate…" : "Get free certificate"}
              </PrimaryButton>
            ) : (
              <>
                {eligibility.reason && <p className="text-sm text-ink-soft">{eligibility.reason}</p>}
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {eligibility.completed !== undefined && eligibility.total !== undefined && (
                    <ProgressRow label="Lessons completed" value={eligibility.completed} max={eligibility.total} />
                  )}
                  {eligibility.examsPassed !== undefined && eligibility.examsTotal !== undefined && eligibility.examsTotal > 0 && (
                    <ProgressRow label="Exams passed" value={eligibility.examsPassed} max={eligibility.examsTotal} />
                  )}
                </div>
                <button type="button" onClick={recheck} className="inline-flex min-h-11 items-center text-sm font-semibold text-forest-800 underline underline-offset-2">Recheck progress</button>
              </>
            )}
            {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          </div>
        )}
      </div>
      <CertificatePrintHelp contact={contact} />
    </section>
  );
}

function ProgressRow({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="min-w-0 rounded-lg bg-forest-50 p-3">
      <div className="flex flex-wrap justify-between gap-1 text-sm">
        <span className="font-medium text-forest-900">{label}</span>
        <span className="font-semibold tabular-nums text-forest-950">{value} / {max}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-forest-100" aria-hidden="true">
        <div className="h-full bg-gold-600" style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%` }} />
      </div>
    </div>
  );
}
