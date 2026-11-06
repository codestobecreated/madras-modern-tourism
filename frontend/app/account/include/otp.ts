// Phone OTP for sign in / register. Demo only: no SMS gateway is connected yet, so the code is generated
// in the browser and shown on screen. When the backend is ready, replace these two functions with calls to
// it (it should send the SMS through a provider such as MSG91, Twilio or Firebase and check the code server-side).

export const otpLength = 6;
export const resendSeconds = 30;

let pending: { phone: string; code: string; expires: number } | null = null;

/** Sends a code to the number. Returns the code only because this is the demo version. */
export async function sendOtp(phone: string): Promise<{ demoCode: string }> {
  const code = String(Math.floor(Math.random() * 10 ** otpLength)).padStart(otpLength, "0");
  pending = { phone, code, expires: Date.now() + 5 * 60_000 };
  return { demoCode: code };
}

export async function verifyOtp(phone: string, code: string): Promise<"ok" | "wrong" | "expired"> {
  if (!pending || pending.phone !== phone || Date.now() > pending.expires) return "expired";
  if (pending.code !== code) return "wrong";
  pending = null;
  return "ok";
}
