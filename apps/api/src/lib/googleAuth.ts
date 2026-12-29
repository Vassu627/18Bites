import { OAuth2Client } from "google-auth-library";
import { config } from "../config";

const client = new OAuth2Client(config.googleClientId);

export interface GoogleProfile {
  email: string;
  name?: string;
  emailVerified: boolean;
}

export async function verifyGoogleIdToken(idToken: string): Promise<GoogleProfile> {
  if (!config.googleClientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured");
  }
  const ticket = await client.verifyIdToken({
    idToken,
    audience: config.googleClientId,
  });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    throw new Error("Google account has no email");
  }
  return {
    email: payload.email.toLowerCase(),
    name: payload.name,
    emailVerified: payload.email_verified === true,
  };
}