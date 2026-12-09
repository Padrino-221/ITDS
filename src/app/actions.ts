"use server";

import { z } from "zod";
import { sendAppEmail } from "@/lib/email";
import { renderItdsEmail } from "@/lib/email-template";
import { prisma } from "@/lib/prisma";

export type ActionState = { ok: boolean; message: string };

const subscribeSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export async function subscribeNewsletter(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = subscribeSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const email = parsed.data.email.toLowerCase();
  await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: {},
    create: { email },
  });

  try {
    await sendAppEmail({
      to: email,
      subject: "Welcome to the ITDS Newsletter",
      ...renderItdsEmail({
        section: "ITDS Newsletter",
        title: "Welcome to the ITDS newsletter",
        paragraphs: ["Thank you for subscribing. You’ll receive department news, research updates, and opportunities from ITDS at UENR."],
        actions: [{ label: "Explore ITDS", url: process.env.NEXT_PUBLIC_SITE_URL || "https://itdsuenr.com" }],
        note: "You can ignore this email if you didn’t subscribe.",
      }),
    });
  } catch (error) {
    console.error("Failed to send newsletter welcome email:", error);
  }

  return { ok: true, message: "Thank you for subscribing to our newsletter!" };
}

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name."),
  email: z.string().email("Please enter a valid email address."),
  subject: z.string().min(3, "Please enter a subject."),
  message: z.string().min(10, "Your message should be at least 10 characters."),
});

export async function submitContact(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await prisma.contactMessage.create({
    data: { ...parsed.data },
  });

  return {
    ok: true,
    message:
      "Thank you! Your message has been sent to the department. We will get back to you soon.",
  };
}
