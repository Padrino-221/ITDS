"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Check, Download, Link2 } from "lucide-react";
import { learnUrl } from "@/lib/utils";
import CertificatePrintHelp, { type CertificateContact } from "./CertificatePrintHelp";

type CertificateData = {
  id: string;
  certificateNo: string;
  issuedAt: string;
  learnerName: string;
  subjectName: string;
};

export default function CertificateView({
  certificate,
  contact,
}: {
  certificate: CertificateData;
  contact: CertificateContact;
}) {
  const verificationPath = learnUrl(`/verify?no=${encodeURIComponent(certificate.certificateNo)}`);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [shareUrl, setShareUrl] = useState("");

  async function copyVerificationLink() {
    const url = new URL(verificationPath, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus("copied");
    } catch {
      setShareUrl(url);
      setCopyStatus("manual");
    }
  }

  const issuedDate = new Date(certificate.issuedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href={learnUrl("/certificate")} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-800 hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        My certificates
      </Link>
      <article className="mt-3 overflow-hidden rounded-2xl border border-forest-100 bg-white">
        <header className="border-b-4 border-gold-500 bg-forest-950 p-5 text-white sm:p-8">
          <div className="flex items-center gap-3">
            <Image src="/itds-logo.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain" />
            <p className="text-sm font-semibold text-white/85">ITDS E-Learning · UENR</p>
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">Certificate of Completion</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-white/90">
            <BadgeCheck className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" /> Issued
          </p>
        </header>
        <div className="p-5 sm:p-8">
          <p className="text-sm font-medium text-ink-soft">Awarded to</p>
          <h2 className="mt-1 break-words font-display text-2xl font-extrabold text-forest-950 sm:text-3xl">{certificate.learnerName}</h2>
          <p className="mt-2 break-words text-base font-semibold text-forest-800">{certificate.subjectName}</p>
          <dl className="mt-5 grid gap-4 border-t border-forest-100 py-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-ink-soft">Certificate number</dt>
              <dd className="mt-1 break-all font-mono text-sm font-bold text-forest-950">{certificate.certificateNo}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-ink-soft">Date issued</dt>
              <dd className="mt-1 text-sm font-semibold text-forest-950"><time dateTime={certificate.issuedAt}>{issuedDate}</time></dd>
            </div>
          </dl>

          <div className="grid gap-2 sm:grid-cols-2">
            <a href={`/api/learn/certificate/${encodeURIComponent(certificate.id)}/pdf`} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-forest-950 px-4 py-3 text-sm font-bold text-white hover:bg-forest-800">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF
            </a>
            <button type="button" onClick={copyVerificationLink} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-forest-200 px-4 py-3 text-sm font-bold text-forest-900 hover:bg-forest-50">
              {copyStatus === "copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
              {copyStatus === "copied" ? "Verification link copied" : "Copy verification link"}
            </button>
          </div>
          {copyStatus === "copied" && <span className="sr-only" role="status">Verification link copied.</span>}
          {copyStatus === "manual" && (
            <label className="mt-3 block text-sm font-medium text-ink-soft">
              Select and copy this link
              <input readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} className="mt-1 w-full rounded-lg border border-forest-200 px-3 py-2 text-sm text-forest-900" />
            </label>
          )}
          <Link className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-forest-800 underline underline-offset-2" href={verificationPath}>
            Open verification page
          </Link>
        </div>
      </article>
      <CertificatePrintHelp contact={contact} />
    </div>
  );
}
