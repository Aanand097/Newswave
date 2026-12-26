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

function getFromAddress(): string {
  return env.EMAIL_FROM || env.SMTP_FROM || "NewsWave <no-reply@newswave.local>";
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

export async function sendVerificationEmail(params: {
  to: string;
  recipientName: string;
  verifyUrl: string;
}): Promise<void> {
  const transporter = createTransporter();

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; background:#F8FAFC; padding:32px 16px; color:#1E293B;">
      <div style="max-width:520px; margin:0 auto; background:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; padding:32px;">
        <h2 style="margin:0 0 12px; color:#142B4D; font-size:20px;">Verify your NewsWave email</h2>
        <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#475569;">
          Hello ${params.recipientName},
        </p>
        <p style="margin:0 0 24px; font-size:14px; line-height:1.6; color:#475569;">
          Welcome to NewsWave. Please confirm your email address by clicking the button below to activate your account.
        </p>
        <a href="${params.verifyUrl}" style="display:inline-block; background:#2563EB; color:#FFFFFF; text-decoration:none; font-weight:600; font-size:14px; padding:12px 24px; border-radius:8px;">
          Verify Email Address
        </a>
        <p style="margin:24px 0 0; font-size:12px; line-height:1.5; color:#64748B;">
          This verification link expires in 24 hours and can only be used once. If you did not create a NewsWave account, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: getFromAddress(),
    to: params.to,
    subject: "Verify your NewsWave email address",
    text: `Hello ${params.recipientName},\n\nVerify your NewsWave account by opening this link: ${params.verifyUrl}\n\nThis link expires in 24 hours.`,
    html,
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  recipientName: string;
  resetUrl: string;
}): Promise<void> {
  const transporter = createTransporter();

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; background:#F8FAFC; padding:32px 16px; color:#1E293B;">
      <div style="max-width:520px; margin:0 auto; background:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; padding:32px;">
        <h2 style="margin:0 0 12px; color:#142B4D; font-size:20px;">Reset your NewsWave password</h2>
        <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#475569;">
          Hello ${params.recipientName},
        </p>
        <p style="margin:0 0 24px; font-size:14px; line-height:1.6; color:#475569;">
          We received a request to reset the password for your NewsWave account. This link expires in <strong>15 minutes</strong> and can only be used once.
        </p>
        <a href="${params.resetUrl}" style="display:inline-block; background:#2563EB; color:#FFFFFF; text-decoration:none; font-weight:600; font-size:14px; padding:12px 24px; border-radius:8px;">
          Reset Password
        </a>
        <p style="margin:24px 0 0; font-size:12px; line-height:1.5; color:#64748B;">
          If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: getFromAddress(),
    to: params.to,
    subject: "Reset your NewsWave password",
    text: `Hello ${params.recipientName},\n\nReset your NewsWave password using this link (valid for 15 minutes): ${params.resetUrl}\n\nIf you did not request this, please ignore this email.`,
    html,
  });
}
