"use client";

import { useState } from "react";
import { submitLessonPractice } from "@/app/learn/actions";
import { PrimaryButton, TextArea } from "@/components/admin/ui";

export default function PracticeExercise({ lessonId }: { lessonId: string }) {
  const [answer, setAnswer] = useState("");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error?: string; success?: boolean }>({});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setFeedback({});
    try {
      const result = await submitLessonPractice(lessonId, answer);
      setFeedback(result);
      if (result.success) window.dispatchEvent(new Event("learn-progress-changed"));
    } catch {
      setFeedback({ error: "We couldn’t save your practice response. Try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <label className="block text-sm font-medium text-forest-900" htmlFor="practice-response">Your response</label>
      <TextArea id="practice-response" rows={4} required maxLength={5000} value={answer} onChange={(event) => setAnswer(event.target.value)} />
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton pending={pending} disabled={!answer.trim()}>{pending ? "Submitting…" : "Submit practice"}</PrimaryButton>
        {feedback.success && <p role="status" className="text-sm text-forest-800">Practice response saved.</p>}
      </div>
      {feedback.error && <p role="alert" className="text-sm text-red-700">{feedback.error}</p>}
    </form>
  );
}
