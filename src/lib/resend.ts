import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is not defined");
}

if (!process.env.EMAIL_FROM || !process.env.EMAIL_NAME) {
  throw new Error("EMAIL_FROM or EMAIL_NAME is not defined");
}

// One Resend client for whole app
export const resend = new Resend(process.env.RESEND_API_KEY);

// Central helper for invite emails
export async function sendInviteEmail(params: {
  to: string;
  inviteLink: string;
  companyName: string;
  adminName: string;
}) {
  const { to, inviteLink, companyName, adminName } = params;

  const subject = `Invitation to join ${companyName}`;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h2>You are invited to join ${companyName}</h2>

      <p>
        <strong>${adminName}</strong> has invited you to join the team at
        <strong>${companyName}</strong>.
      </p>

      <p>Click the button below to accept the invitation:</p>

      <a href="${inviteLink}"
         style="display:inline-block;padding:10px 16px;background:#2563eb;color:white;text-decoration:none;border-radius:6px;">
        Accept Invitation
      </a>

      <p style="margin-top:16px;color:#555;">
        This invitation link will expire in 48 hours.
      </p>

      <hr />
      <p style="font-size:12px;color:#888;">
        Sent by AI Business Cloud
      </p>
    </div>
  `;
  const { error } = await resend.emails.send({
    from: `"${process.env.EMAIL_NAME}" <${process.env.EMAIL_FROM}>`,
    to,
    subject,
    html,
  });
  if (error) {
    console.log("Resend Error", error);
    throw new Error("Failed to send invite link");
  }
}
