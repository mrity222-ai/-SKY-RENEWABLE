import nodemailer from 'nodemailer';

interface MailPayload {
  fromName: string;
  to: string;
  subject: string;
  html: string;
}

async function sendMailSafely(
  payload: MailPayload
): Promise<{ sent: boolean; reason?: string }> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || 'smtp.hostinger.com';
  const primaryPort = Number(process.env.SMTP_PORT || 465);
  const from = process.env.SMTP_FROM || user || 'info@skyrenewable.in';

  if (!user || !pass || !payload.to) {
    return {
      sent: false,
      reason: !payload.to ? 'No recipient email' : 'SMTP credentials not configured',
    };
  }

  const attempts = [
    { port: primaryPort, secure: primaryPort === 465 },
    { port: primaryPort === 465 ? 587 : 465, secure: primaryPort !== 465 },
  ];

  let lastError: unknown = null;

  for (const cfg of attempts) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port: cfg.port,
        secure: cfg.secure,
        requireTLS: !cfg.secure,
        auth: { user, pass },
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 20000,
        tls: {
          minVersion: 'TLSv1.2',
        },
      });

      await transporter.sendMail({
        from: `"${payload.fromName}" <${from}>`,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      });

      return { sent: true };
    } catch (err) {
      lastError = err;
      const code = (err as { code?: string })?.code;
      // Only fallback on connection/network errors, not auth errors
      if (code === 'EAUTH') break;
    }
  }

  console.error('SMTP send error:', lastError);
  return { sent: false, reason: 'Failed to send email via SMTP' };
}

interface SubsidyEmailParams {
  to: string;
  fullName: string;
  refId: string;
  status: string;
  monthlyBill: string;
}

export async function sendSubsidyStatusEmail({
  to,
  fullName,
  refId,
  status,
  monthlyBill,
}: SubsidyEmailParams): Promise<{ sent: boolean; reason?: string }> {
  return sendMailSafely({
    fromName: 'Sky Renewable',
    to,
    subject: `Solar Subsidy Application Received — ${refId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #DCE7F5; border-radius: 16px; padding: 24px; color: #14213D;">
        <h2 style="margin-top: 0; color: #2563EB;">Sky Renewable — Subsidy Application</h2>
        <p>Namaste <strong>${fullName}</strong>,</p>
        <p>Thank you for applying for the PM Surya Ghar Solar Subsidy with Sky Renewable. Your application and documents have been received.</p>
        <div style="background: #F0F7FF; border-radius: 12px; padding: 16px; margin: 18px 0;">
          <p style="margin: 4px 0; font-size: 13px; color: #64748B;">Application Number</p>
          <p style="margin: 0 0 10px 0; font-size: 20px; font-weight: bold; color: #2563EB;">${refId}</p>
          <p style="margin: 4px 0; font-size: 13px;"><strong>Current Status:</strong> ${status}</p>
          <p style="margin: 4px 0; font-size: 13px;"><strong>Monthly Electricity Bill:</strong> ₹${monthlyBill}</p>
        </div>
        <p style="font-size: 13px; color: #475569;">Please keep this Application Number for future reference. Our solar consultant will contact you shortly.</p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #64748B; margin: 0;">Sky Renewable | +91 88711 05807 | https://skyrenewable.in</p>
      </div>
    `,
  });
}

export async function sendAdminOtpEmail({
  to,
  otp,
  purpose,
  username,
}: {
  to: string;
  otp: string;
  purpose: 'login' | 'reset' | 'profile_update';
  username: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const isReset = purpose === 'reset';
  const isProfile = purpose === 'profile_update';
  const subject = isReset
    ? 'Sky Renewable Admin — Password Reset OTP'
    : isProfile
      ? 'Sky Renewable Admin — Profile Update Verification OTP'
      : 'Sky Renewable Admin — Login OTP';

  const heading = isReset
    ? 'Reset Admin Password'
    : isProfile
      ? 'Confirm Admin Profile Change'
      : 'Admin Login OTP';

  const message = isReset
    ? 'Use the OTP below to reset your Sky Renewable Admin password:'
    : isProfile
      ? 'Use the OTP below to confirm updating your Admin username, email, or password:'
      : 'Use the OTP below to sign in to your Sky Renewable Admin Dashboard:';

  return sendMailSafely({
    fromName: 'Sky Renewable Admin',
    to,
    subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #DCE7F5; border-radius: 16px; padding: 24px; color: #14213D;">
        <h2 style="margin-top: 0; color: #2563EB;">${heading}</h2>
        <p>Hello <strong>${username}</strong>,</p>
        <p>${message}</p>
        <div style="background: #F0F7FF; border-radius: 12px; padding: 18px; text-align: center; margin: 18px 0;">
          <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #14213D;">${otp}</span>
        </div>
        <p style="font-size: 13px; color: #64748B;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 18px 0;" />
        <p style="font-size: 12px; color: #64748B; margin: 0;">Sky Renewable | https://skyrenewable.in</p>
      </div>
    `,
  });
}
