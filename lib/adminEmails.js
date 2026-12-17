// Pure helpers (no DB / Next imports) so they can be unit-checked easily.
// ADMIN_EMAILS env var: comma-separated list, e.g. "abdul@example.com, other@example.com"
export function parseAdminEmails(value) {
  if (!value || typeof value !== "string") return [];
  return value
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.length > 0 && email.includes("@"));
}

export function isAdminEmail(email, adminEmailsValue = process.env.ADMIN_EMAILS) {
  if (!email || typeof email !== "string") return false;
  return parseAdminEmails(adminEmailsValue).includes(email.trim().toLowerCase());
}
