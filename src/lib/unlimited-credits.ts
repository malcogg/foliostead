/** Comma-separated test emails that may publish without spending credits. */
export function unlimitedCreditEmails(raw = process.env.UNLIMITED_CREDITS_EMAILS) {
  return (raw ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function emailHasUnlimitedCredits(email: string | null | undefined, raw = process.env.UNLIMITED_CREDITS_EMAILS) {
  const needle = email?.trim().toLowerCase() ?? "";
  if (!needle) return false;
  return unlimitedCreditEmails(raw).includes(needle);
}
