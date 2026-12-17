// Sends one email through SMTP. In development this is Mailpit, which catches every email locally.
import nodemailer from "nodemailer";
import type { EmailJob } from "../queues";
import { renderEmail } from "./templates";

const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "localhost",
  port: Number(process.env.SMTP_PORT ?? 1025),
  secure: false,
  connectionTimeout: 5000,
});

export async function sendEmail(job: EmailJob) {
  const { subject, html } = renderEmail(job);
  return transport.sendMail({
    from: process.env.MAIL_FROM ?? "سوق <no-reply@souq.test>",
    to: job.to,
    subject,
    html,
  });
}
