import nodemailer from 'nodemailer';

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
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM || user || 'skyrenewable06@gmail.com';

  if (!user || !pass || !to) {
    return {
      sent: false,
      reason: !to ? 'No recipient email' : 'SMTP credentials not configured',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"Sky Renewable" <${from}>`,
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

    return { sent: true };
  } catch (err) {
    console.error('Email send error:', err);
    return { sent: false, reason: 'SMTP send failed' };
  }
}
