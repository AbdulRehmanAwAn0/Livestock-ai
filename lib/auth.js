import crypto from "crypto";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getUserAccess, trialEndFrom } from "@/lib/plans";

export const SESSION_COOKIE_NAME = "livestock_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("Please define AUTH_SECRET in .env.local");
  }
  return secret;
}

// User ID aur expiry ko base64url + HMAC-SHA256 signature se sign karna
export function createSessionToken(userId) {
  const payload = {
    userId: String(userId),
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

// Token ka signature aur expiry check karna
export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSignature);
  const expectedBuf = Buffer.from(expectedSignature);

  // Timing-safe comparison taake signature guessing attack na ho
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );
    if (!payload.userId || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// Response par secure httpOnly session cookie set karna
export function setSessionCookie(response, userId) {
  const token = createSessionToken(userId);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

// Logout par session cookie clear karna
export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

// Har protected page aur API route mein current logged-in user nikalne ka helper
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifySessionToken(token);
    if (!payload) return null;

    await connectDB();
    const user = await User.findById(payload.userId)
      .select("_id name email preferredLanguage createdAt plan trialEndsAt planExpiresAt emailVerified")
      .lean();

    if (!user) return null;

    // Purane users (OTP system se pehle ke): field missing = grandfathered
    // verified. Migration-on-read: pehli check par true save kar do.
    if (user.emailVerified === undefined) {
      await User.updateOne({ _id: user._id }, { $set: { emailVerified: true } });
      user.emailVerified = true;
    }

    // Purane users (pricing se pehle ke): pehli check par 3 din ka grace trial
    // start kar do taake wo achanak lock na ho jayen.
    let access = getUserAccess(user);
    if (access.needsTrialGrace) {
      const trialEndsAt = trialEndFrom();
      await User.updateOne(
        { _id: user._id },
        { $set: { plan: "trial", trialEndsAt } }
      );
      user.plan = "trial";
      user.trialEndsAt = trialEndsAt;
      access = getUserAccess(user);
    }

    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      preferredLanguage: user.preferredLanguage,
      emailVerified: user.emailVerified !== false,
      plan: user.plan || "trial",
      trialEndsAt: user.trialEndsAt ? new Date(user.trialEndsAt).toISOString() : null,
      planExpiresAt: user.planExpiresAt ? new Date(user.planExpiresAt).toISOString() : null,
      access,
    };
  } catch {
    return null;
  }
}

// Current language preference (default "en"): user profile ya cookie se
export async function getCurrentLanguage(user = null) {
  if (user?.preferredLanguage === "ur" || user?.preferredLanguage === "en") {
    return user.preferredLanguage;
  }
  try {
    const cookieStore = await cookies();
    const cookieLang = cookieStore.get("livestock_lang")?.value;
    return cookieLang === "ur" ? "ur" : "en";
  } catch {
    return "en";
  }
}
