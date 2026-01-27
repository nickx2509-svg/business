import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInviteEmail(params: {
  to: string;
  inviteLink: string;
  companyName: string;
  adminName: string;
}) {
  const { to, inviteLink, companyName, adminName } = params;

  const subject = `Invitation to join ${companyName}`;

  const html = `
    <h2>You are invited to join ${companyName}</h2>
    <p>${adminName} has invited you.</p>
    <a href="${inviteLink}">Accept Invitation</a>
  `;

  // 🔒 IMPORTANT: In dev, ALWAYS send to your own email
  const safeTo = "thenamanhub@gmail.com";

  const { error } = await resend.emails.send({
    from: `"${companyName}" <${process.env.EMAIL_FROM}>`,
    to: safeTo, // 👈 force your own email
    subject,
    html,
  });

  if (error) {
    console.error("Resend error:", error);
    throw new Error("Failed to send invite email");
  }

  console.log("Email sent successfully to", safeTo);
}
