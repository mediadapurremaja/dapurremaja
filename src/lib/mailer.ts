import nodemailer from "nodemailer";
import { env, isSmtpConfigured } from "@/env";

function createTransporter() {
  if (!isSmtpConfigured()) {
    throw new Error(
      "Konfigurasi SMTP belum aktif. Pastikan SMTP_HOST, SMTP_USER, dan SMTP_PASS (Google App Password) sudah diisi."
    );
  }

  const secure = env.SMTP_SECURE !== "false" && env.SMTP_PORT === 465;

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

function getFromAddress(): string {
  return env.SMTP_FROM || `Dapur Remaja <${env.SMTP_USER || "mediadapurremaja@gmail.com"}>`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderEmailShell(params: {
  preheader: string;
  badge: string;
  heading: string;
  greeting: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footnote: string;
}): string {
  const safeUrl = escapeHtml(params.ctaUrl);
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.heading)} — Dapur Remaja</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:20px;border:1px solid #e4e4e7;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px;background:linear-gradient(135deg,#18181b 0%,#312e81 100%);color:#ffffff;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#fbbf24;">${escapeHtml(params.badge)}</div>
              <div style="margin-top:8px;font-size:22px;font-weight:800;letter-spacing:-0.02em;">dapurremaja<span style="color:#fb923c;">.id</span></div>
              <div style="margin-top:4px;font-size:13px;color:#d4d4d8;">Hiburan Video Pendek &amp; YouTube Shorts Indonesia</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px;font-size:20px;font-weight:800;color:#09090b;">${escapeHtml(params.heading)}</h1>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#3f3f46;">${params.greeting}</p>
              <div style="font-size:14px;line-height:1.65;color:#3f3f46;">${params.bodyHtml}</div>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:26px 0;">
                <tr>
                  <td style="border-radius:14px;background-color:#4f46e5;">
                    <a href="${safeUrl}" style="display:inline-block;padding:14px 26px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:14px;">${escapeHtml(params.ctaLabel)}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#71717a;">Jika tombol di atas tidak berfungsi, salin dan tempel tautan berikut ke browser kamu:</p>
              <p style="margin:0 0 20px;font-size:12px;line-height:1.5;word-break:break-all;color:#4f46e5;">${safeUrl}</p>
              <hr style="border:none;border-top:1px solid #e4e4e7;margin:20px 0;" />
              <p style="margin:0;font-size:12px;line-height:1.6;color:#71717a;">${escapeHtml(params.footnote)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background-color:#fafafa;border-top:1px solid #f4f4f5;font-size:11px;color:#71717a;text-align:center;">
              &copy; ${new Date().getFullYear()} Dapur Remaja (dapurremaja.id) &middot; Ekosistem DRFM 107.8 FM Depok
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
  fullName: string;
  verifyUrl: string;
}): Promise<{ messageId: string }> {
  const transporter = createTransporter();
  const safeName = escapeHtml(params.fullName);

  const html = renderEmailShell({
    preheader: "Aktifkan akun Dapur Remaja kamu dalam 1 klik.",
    badge: "Verifikasi Email Akun",
    heading: "Satu langkah lagi untuk aktifkan akunmu!",
    greeting: `Halo <strong>${safeName}</strong>,`,
    bodyHtml:
      "<p style='margin:0;'>Terima kasih sudah mendaftar di <strong>Dapur Remaja (dapurremaja.id)</strong>. Klik tombol di bawah ini untuk memverifikasi alamat email kamu dan langsung masuk ke akunmu.</p>",
    ctaLabel: "Verifikasi Email & Masuk",
    ctaUrl: params.verifyUrl,
    footnote:
      "Tautan verifikasi ini berlaku selama 24 jam. Jika kamu tidak merasa mendaftar di dapurremaja.id, abaikan saja email ini.",
  });

  const info = await transporter.sendMail({
    from: getFromAddress(),
    to: params.to,
    subject: "Verifikasi Akun Dapur Remaja (dapurremaja.id)",
    text: `Halo ${params.fullName},\n\nTerima kasih sudah mendaftar di Dapur Remaja (dapurremaja.id).\nBuka tautan berikut untuk memverifikasi email kamu (berlaku 24 jam):\n\n${params.verifyUrl}\n\nJika kamu tidak merasa mendaftar, abaikan email ini.\n\nSalam,\nTim Dapur Remaja`,
    html,
  });

  return { messageId: info.messageId };
}

export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
}): Promise<{ messageId: string }> {
  const transporter = createTransporter();
  const safeName = escapeHtml(params.fullName);

  const html = renderEmailShell({
    preheader: "Permintaan atur ulang kata sandi akun Dapur Remaja kamu.",
    badge: "Keamanan Akun",
    heading: "Atur ulang kata sandi akunmu",
    greeting: `Halo <strong>${safeName}</strong>,`,
    bodyHtml:
      "<p style='margin:0;'>Kami menerima permintaan untuk mengatur ulang kata sandi akun <strong>Dapur Remaja (dapurremaja.id)</strong> yang terhubung dengan email ini. Klik tombol di bawah untuk membuat kata sandi baru.</p>",
    ctaLabel: "Buat Kata Sandi Baru",
    ctaUrl: params.resetUrl,
    footnote:
      "Tautan reset kata sandi ini hanya berlaku selama 60 menit dan hanya bisa dipakai sekali. Jika kamu tidak meminta reset kata sandi, abaikan email ini — akunmu tetap aman.",
  });

  const info = await transporter.sendMail({
    from: getFromAddress(),
    to: params.to,
    subject: "Reset Kata Sandi Akun Dapur Remaja (dapurremaja.id)",
    text: `Halo ${params.fullName},\n\nKami menerima permintaan untuk mengatur ulang kata sandi akun Dapur Remaja kamu.\nBuka tautan berikut dalam 60 menit:\n\n${params.resetUrl}\n\nJika kamu tidak meminta ini, abaikan email ini.\n\nSalam,\nTim Dapur Remaja`,
    html,
  });

  return { messageId: info.messageId };
}
