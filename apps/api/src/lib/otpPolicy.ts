import { config } from "../config";

const DEFAULT_MOCK_OTP_PHONES = ["+919999000001", "+919999000002"];

/** Phones allowed to receive `devCode` in the API response when SMS_PROVIDER=mock. */
export function canRevealDevOtp(phone: string): boolean {
  if (config.smsProvider !== "mock") return false;
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_OTP_IN_PROD !== "true") {
    return false;
  }
  const allowlist = config.mockOtpPhones.length > 0 ? config.mockOtpPhones : DEFAULT_MOCK_OTP_PHONES;
  return allowlist.includes(phone);
}