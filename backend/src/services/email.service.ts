import nodemailer from "nodemailer";
import { env } from "../config/env";
import { AppError } from "../middleware/errorHandler";

export function isEmailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

export function assertEmailConfigured(): void {
  if (!isEmailConfigured()) {
    throw new AppError(
      "Email delivery is not configured on the server. Please configure SMTP_HOST, SMTP_USER, and SMTP_PASS.",
      503,
      "EMAIL_NOT_CONFIGURED",
    );
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getFromAddress(): string {
  const configured = env.EMAIL_FROM || env.SMTP_FROM;
  if (configured) {
    // Ensure a consistent "NewsWave <address>" display name if only a bare email was provided
    if (!configured.includes("<") && configured.includes("@")) {
      return `NewsWave <${configured}>`;
    }
    return configured;
  }
  if (env.SMTP_USER) {
    return `NewsWave <${env.SMTP_USER}>`;
  }
  return "NewsWave <no-reply@newswave.local>";
}

function getReplyToAddress(): string | undefined {
  return env.EMAIL_REPLY_TO || env.SMTP_USER || undefined;
}

function createTransporter() {
  assertEmailConfigured();
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

function buildEmailLayout(params: {
  title: string;
  greeting: string;
  intro: string;
  ctaLabel: string;
  ctaUrl: string;
  expiryNote: string;
  securityNote: string;
}): string {
  const safeTitle = escapeHtml(params.title);
  const safeGreeting = escapeHtml(params.greeting);
  const safeIntro = escapeHtml(params.intro);
  const safeCtaLabel = escapeHtml(params.ctaLabel);
  const safeExpiry = escapeHtml(params.expiryNote);
  const safeSecurity = escapeHtml(params.securityNote);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0; padding:0; background-color:#F8FAFC; font-family:Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color:#1E293B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FAFC; padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px; background-color:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; overflow:hidden;">
          <tr>
            <td style="background-color:#142B4D; padding:20px 32px;">
              <span style="font-size:18px; font-weight:700; color:#FFFFFF; letter-spacing:-0.01em;">NewsWave</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px; font-size:20px; line-height:1.3; font-weight:700; color:#142B4D;">
                ${safeTitle}
              </h1>
              <p style="margin:0 0 14px; font-size:14px; line-height:1.6; color:#334155;">
                ${safeGreeting}
              </p>
              <p style="margin:0 0 24px; font-size:14px; line-height:1.6; color:#475569;">
                ${safeIntro}
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                <tr>
                  <td style="border-radius:8px; background-color:#2563EB;">
                    <a href="${params.ctaUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:12px 24px; font-size:14px; font-weight:600; color:#FFFFFF; text-decoration:none;">
                      ${safeCtaLabel}
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 12px; font-size:13px; line-height:1.5; color:#475569;">
                ${safeExpiry}
              </p>
              <p style="margin:0 0 16px; font-size:12px; line-height:1.5; color:#64748B;">
                If the button above does not work, copy and paste this link into your browser:<br />
                <a href="${params.ctaUrl}" style="color:#2563EB; word-break:break-all;">${escapeHtml(params.ctaUrl)}</a>
              </p>
              <hr style="border:none; border-top:1px solid #E2E8F0; margin:20px 0;" />
              <p style="margin:0; font-size:12px; line-height:1.5; color:#64748B;">
                ${safeSecurity}
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F8FAFC; padding:16px 32px; border-top:1px solid #E2E8F0;">
              <p style="margin:0; font-size:11px; color:#64748B;">
                NewsWave — AI-Assisted, Location-Aware &amp; Community-Driven News Platform
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendVerificationEmail(params: {
  to: string;
  recipientName: string;
  verifyUrl: string;
}): Promise<void> {
  const transporter = createTransporter();
  const replyTo = getReplyToAddress();

  const html = buildEmailLayout({
    title: "Confirm your NewsWave email address",
    greeting: `Hello ${params.recipientName},`,
    intro:
      "Thank you for creating a NewsWave account. Please confirm your email address using the button below to activate your reader profile.",
    ctaLabel: "Verify Email Address",
    ctaUrl: params.verifyUrl,
    expiryNote: "This confirmation link is valid for 24 hours and can only be used once.",
    securityNote:
      "You are receiving this email because a NewsWave account was registered with this address. If you did not register, you can safely ignore this message.",
  });

  const text = [
    `Hello ${params.recipientName},`,
    "",
    "Thank you for creating a NewsWave account. Please confirm your email address by opening the link below:",
    params.verifyUrl,
    "",
    "This confirmation link is valid for 24 hours and can only be used once.",
    "If you did not register for NewsWave, you can safely ignore this message.",
    "",
    "— NewsWave",
  ].join("\n");

  try {
    await transporter.sendMail({
      from: getFromAddress(),
      ...(replyTo ? { replyTo } : {}),
      to: params.to,
      subject: "Confirm your NewsWave email address",
      text,
      html,
      headers: {
        "X-Auto-Response-Suppress": "OOF, AutoReply",
      },
    });
  } catch (err) {
    console.error("Failed to send verification email:", (err as Error).message);
    throw new AppError(
      "Failed to send verification email. Please check email configuration and try again.",
      502,
      "EMAIL_DELIVERY_FAILED",
    );
  }
}

export async function sendPasswordResetEmail(params: {
  to: string;
  recipientName: string;
  resetUrl: string;
}): Promise<void> {
  const transporter = createTransporter();
  const replyTo = getReplyToAddress();

  const html = buildEmailLayout({
    title: "Reset your NewsWave password",
    greeting: `Hello ${params.recipientName},`,
    intro:
      "We received a request to reset the password for your NewsWave account. Use the button below to choose a new password.",
    ctaLabel: "Reset Password",
    ctaUrl: params.resetUrl,
    expiryNote: "This password reset link is valid for 15 minutes and can only be used once.",
    securityNote:
      "If you did not request a password reset, no changes have been made to your account and you can safely ignore this email.",
  });

  const text = [
    `Hello ${params.recipientName},`,
    "",
    "We received a request to reset the password for your NewsWave account. Open the link below to set a new password:",
    params.resetUrl,
    "",
    "This password reset link is valid for 15 minutes and can only be used once.",
    "If you did not request a password reset, you can safely ignore this message.",
    "",
    "— NewsWave",
  ].join("\n");

  try {
    await transporter.sendMail({
      from: getFromAddress(),
      ...(replyTo ? { replyTo } : {}),
      to: params.to,
      subject: "Reset your NewsWave password",
      text,
      html,
      headers: {
        "X-Auto-Response-Suppress": "OOF, AutoReply",
      },
    });
  } catch (err) {
    console.error("Failed to send password reset email:", (err as Error).message);
    throw new AppError(
      "Failed to send password reset email. Please try again later.",
      502,
      "EMAIL_DELIVERY_FAILED",
    );
  }
}
