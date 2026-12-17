
import { Resend } from "resend";

let resendClient = null;

const getResendClient = () => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }

  return resendClient;
};

export const sendVerificationEmail = async ({ to, token }) => {
  if (!process.env.EMAIL_FROM) {
    throw new Error("EMAIL_FROM is not configured.");
  }

  if (!process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL is not configured.");
  }

  const verificationUrl = new URL(
    "/verify-email",
    process.env.CLIENT_URL
  );

  verificationUrl.searchParams.set("token", token);

  const resend = getResendClient();

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to,
    subject: "Verify your MarketHub account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Welcome to MarketHub!</h2>
        <p>Thanks for creating your account.</p>
        <p>Please verify your email address by clicking below.</p>
        <a href="${verificationUrl.toString()}">
          Verify Email
        </a>
        <p>This link expires in 24 hours.</p>
        <p>If you did not create this account, ignore this email.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error(`Failed to send verification email: ${error.message}`);
  }

  return data;
};
