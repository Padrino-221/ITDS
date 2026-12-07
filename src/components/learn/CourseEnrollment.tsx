"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { enrollInCourse } from "@/app/learn/actions";
import { PrimaryButton } from "@/components/admin/ui";
import { learnUrl } from "@/lib/utils";

export default function CourseEnrollment({ subjectId }: { subjectId: string }) {
  const [status, setStatus] = useState<"loading" | "guest" | "available" | "enrolled" | "unavailable">("loading");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/learn/enrollment?subjectId=${encodeURIComponent(subjectId)}`, {
      cache: "no-store", signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Enrollment unavailable");
        const { signedIn, enrolled } = await response.json();
        if (!controller.signal.aborted) setStatus(enrolled ? "enrolled" : signedIn ? "available" : "guest");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("unavailable");
      });
    return () => controller.abort();
  }, [subjectId]);

  async function enroll() {
    setPending(true);
    setError("");
    try {
      const result = await enrollInCourse(subjectId);
      if (result.enrolled) setStatus("enrolled");
      else setError(result.error ?? "Enrollment failed. Try again.");
    } catch {
      setError("Enrollment failed. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (status === "loading") return null;
  return (
    <div className="mb-6">
      {status === "enrolled" && <p role="status" className="text-sm font-semibold text-forest-800">Enrolled in this course</p>}
      {status === "guest" && <Link className="text-sm font-bold text-forest-800 underline" href={learnUrl("/account/signin")}>Sign in to enroll</Link>}
      {status === "available" && (
        <PrimaryButton type="button" pending={pending} onClick={enroll}>
          {pending ? "Enrolling…" : "Enroll in this course"}
        </PrimaryButton>
      )}
      {status === "unavailable" && <p className="text-sm text-ink-soft">Enrollment is temporarily unavailable.</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
