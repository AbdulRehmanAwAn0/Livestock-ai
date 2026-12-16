// Shared email validation (client + server).
// NOTE: This checks format/fake/disposable addresses only. Proving the user
// owns the inbox needs a verification code/link sent via an email service
// (e.g. Resend/SendGrid) — not faked here.

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "tempmail.com", "temp-mail.org", "guerrillamail.com",
  "guerrillamail.net", "10minutemail.com", "10minutemail.net", "yopmail.com",
  "throwawaymail.com", "throwaway.email", "fakeinbox.com", "sharklasers.com",
  "getnada.com", "nada.email", "maildrop.cc", "dispostable.com",
  "trashmail.com", "mohmal.com", "emailondeck.com", "mintemail.com",
  "mytemp.email", "tempr.email", "discard.email", "spamgourmet.com",
  "mailnesia.com", "anonbox.net", "burnermail.io", "inboxbear.com",
]);

const FAKE_DOMAINS = new Set([
  "example.com", "example.org", "example.net", "test.com", "test.test",
  "a.com", "a.a", "b.com", "domain.com", "email.com", "mail.com.invalid",
  "localhost", "invalid.com", "fake.com", "none.com", "noemail.com",
]);

const FAKE_LOCALS = new Set([
  "test", "testing", "fake", "asdf", "qwerty", "abc", "xyz", "a", "b",
  "admin123", "user123", "none", "noemail", "example", "sample", "demo123",
]);

// Common typing mistakes -> correct domain
const TYPO_DOMAINS = {
  "gmial.com": "gmail.com", "gamil.com": "gmail.com", "gmail.con": "gmail.com",
  "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmai.com": "gmail.com",
  "gmaill.com": "gmail.com", "gmailcom.com": "gmail.com", "gnail.com": "gmail.com",
  "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com",
  "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com", "hotmai.com": "hotmail.com",
  "outlok.com": "outlook.com", "outlook.con": "outlook.com", "outloo.com": "outlook.com",
  "icloud.con": "icloud.com", "iclod.com": "icloud.com",
};

const EMAIL_RE =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function validateEmail(raw) {
  const email = String(raw ?? "").trim().toLowerCase();
  if (!email) return { ok: false, error: "Email is required." };
  if (/\s/.test(email))
    return { ok: false, error: "Email cannot contain spaces. Please enter your real email address." };
  if (email.length > 254 || !EMAIL_RE.test(email))
    return { ok: false, error: "Please enter a correct email address, e.g. yourname@gmail.com." };

  const [local, domain] = email.split("@");
  const tld = domain.split(".").pop();
  if (!/^[a-z]{2,24}$/.test(tld))
    return { ok: false, error: "Please enter a correct email address with a valid ending like .com or .pk." };
  if (local.length < 2 || FAKE_LOCALS.has(local) || /^(.)\1+$/.test(local))
    return { ok: false, error: "Please use your real, official email address — fake emails are not allowed." };
  if (FAKE_DOMAINS.has(domain) || domain.endsWith(".invalid") || domain.endsWith(".test") || domain.endsWith(".local"))
    return { ok: false, error: "Please use your real, official email address — fake emails are not allowed." };
  if (DISPOSABLE_DOMAINS.has(domain))
    return { ok: false, error: "Temporary/disposable emails are not allowed. Please use your real email address." };

  const suggestion = TYPO_DOMAINS[domain] ? `${local}@${TYPO_DOMAINS[domain]}` : null;
  if (suggestion)
    return { ok: false, error: `Did you mean ${suggestion}? Please check your email spelling.`, suggestion };

  return { ok: true, email };
}
