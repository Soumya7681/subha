"use server";

import nodemailer from "nodemailer";

// Emails the reply through Gmail. This file runs only on the server, so neither
// the password (see .env.example) nor the address appears in the page.
const REPLY_TO_EMAIL = "routsoumyaranjan61@gmail.com";

export type ReplyState = { sent: boolean; error: string };

export async function sendReply(_: ReplyState, form: FormData): Promise<ReplyState> {
  const message = String(form.get("message") ?? "").trim();
  if (!message) return { sent: false, error: "Write something first." };
  if (message.length > 2000) return { sent: false, error: "Please keep it under 2000 characters." };

  const failed = { sent: false, error: "It didn't send. Your words are still here, so please try again." };
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    console.error("Reply not sent: set SMTP_USER and SMTP_PASS.");
    return failed;
  }

  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transport.sendMail({
      from: `"Reply box" <${SMTP_USER}>`,
      to: REPLY_TO_EMAIL,
      subject: "A reply from your apology page",
      text: message,
    });
  } catch (error) {
    console.error("Reply not sent:", error);
    return failed;
  }

  return { sent: true, error: "" };
}
