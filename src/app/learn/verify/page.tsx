import { BadgeCheck, SearchX, ShieldCheck } from "lucide-react";
import { getCertificateForVerification } from "@/lib/learn";
import { formatDate, learnUrl } from "@/lib/utils";

export const metadata = {
  title: "Verify a Certificate",
  description:
    "Verify the authenticity of an ITDS E-Learning Hub certificate by its certificate number.",
};

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ no?: string | string[] }>;
}) {
  const { no } = await searchParams;
  const query = (typeof no === "string" ? no : no?.[0] ?? "").trim().toUpperCase();

  // Auth-free by design: employers and third parties verify certificates
  // without an account. The lookup returns public-safe fields only.
  const result = query
    ? await getCertificateForVerification(query)
    : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-950 text-gold-300">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold text-forest-950 sm:text-3xl">Verify a certificate</h1>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">Enter the number from an ITDS E-Learning certificate to confirm it was issued by UENR.</p>
        </div>
      </div>

      <form method="get" action={learnUrl("/verify")} className="mt-5 grid gap-3 rounded-2xl border border-forest-100 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:p-5">
        <div className="min-w-0">
          <label htmlFor="certificate-number" className="mb-1.5 block text-sm font-medium text-forest-900">Certificate number</label>
          <input
            id="certificate-number"
            name="no"
            defaultValue={query}
            placeholder="ITDS-2026-ART-001"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            required
            className="min-h-11 w-full rounded-xl border border-forest-200 px-3 py-2.5 font-mono text-base uppercase text-forest-950 focus:border-forest-500"
          />
        </div>
        <button className="min-h-11 rounded-xl bg-forest-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-forest-800">Verify</button>
      </form>

      {query && !result && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
          <SearchX className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold">No certificate found</h2>
            <p className="mt-1 text-sm leading-relaxed">Check the number and its dashes, or confirm it with the certificate holder.</p>
          </div>
        </div>
      )}

      {result && (
        <section className="mt-4 overflow-hidden rounded-2xl border border-forest-100 bg-white" aria-labelledby="verification-result">
          <h2 id="verification-result" className="flex items-center gap-2 bg-emerald-50 px-4 py-3 font-display font-bold text-emerald-800 sm:px-5">
            <BadgeCheck className="h-5 w-5 shrink-0" aria-hidden="true" /> Certificate verified
          </h2>
          <dl className="grid gap-4 p-4 text-sm sm:grid-cols-2 sm:p-5">
            <div>
              <dt className="text-ink-soft">Issued to</dt>
              <dd className="mt-1 break-words font-semibold text-forest-950">{result.learnerName}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Course</dt>
              <dd className="mt-1 break-words font-semibold text-forest-950">{result.subjectName}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Date issued</dt>
              <dd className="mt-1 font-semibold text-forest-950">{formatDate(result.issuedAt)}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Certificate number</dt>
              <dd className="mt-1 break-all font-mono font-semibold text-forest-950">{result.certificateNo}</dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}
