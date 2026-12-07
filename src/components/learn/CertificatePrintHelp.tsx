import { ChevronDown, Printer } from "lucide-react";

export type CertificateContact = { phone: string; email: string; hours?: string };

export default function CertificatePrintHelp({ contact }: { contact: CertificateContact }) {
  return (
    <details className="group mt-4 rounded-xl border border-forest-100 bg-white">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-forest-900 [&::-webkit-details-marker]:hidden">
        <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
        Request a printed copy
        <ChevronDown className="ml-auto h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-2 px-4 pb-4 text-sm leading-relaxed text-ink-soft">
        <p>Contact the department to arrange and pay for a printed copy.</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {contact.phone && <a className="font-semibold text-forest-900 underline" href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>}
          {contact.email && <a className="break-all font-semibold text-forest-900 underline" href={`mailto:${contact.email}`}>{contact.email}</a>}
        </div>
        {contact.hours && <p>{contact.hours}</p>}
      </div>
    </details>
  );
}
