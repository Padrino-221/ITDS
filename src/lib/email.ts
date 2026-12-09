import nodemailer from "nodemailer";
import type { SendMailOptions } from "nodemailer";

type AppEmail = Pick<SendMailOptions, "to" | "subject" | "text" | "html">;

export function createEmailSender() {
  const user = process.env.SES_SMTP_USERNAME;
  const pass = process.env.SES_SMTP_PASSWORD;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host: process.env.SES_SMTP_HOST || "email-smtp.us-east-1.amazonaws.com",
    port: 587,
    secure: false,
    requireTLS: true,
    auth: { user, pass },
    pool: true,
    maxConnections: 1,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  }, {
    from: "ITDS Support <support@itdsuenr.com>",
    replyTo: "itdsuenr.support@gmail.com",
  });
}

export async function sendAppEmail(message: AppEmail) {
  const sender = createEmailSender();
  if (!sender) return;
  try {
    await sender.sendMail(message);
  } finally {
    sender.close();
  }
}
