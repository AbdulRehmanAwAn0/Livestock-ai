// Pricing plans + access rules (pure helpers, no DB/Next imports — unit-testable).
// Abdul ke plans:
//   Basic  Rs 5,000/month — naye user ko pehle 3 din FREE trial
//   Farmer Rs 9,000/month — advanced (stage-aware) feed formula
//   Farm   Rs 16,000/month — sab kuch + calcium & vitamin recommendations
import { isAdminEmail } from "./adminEmails.js";

export const TRIAL_DAYS = 3;
export const PLAN_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export const PLANS = {
  basic: { key: "basic", name: "Basic", priceRs: 5000, dietTier: "basic" },
  farmer: { key: "farmer", name: "Farmer", priceRs: 9000, dietTier: "farmer" },
  farm: { key: "farm", name: "Farm", priceRs: 16000, dietTier: "farm" },
};

export const PLAN_KEYS = ["trial", "basic", "farmer", "farm"];

export function normalizePlan(plan) {
  return PLAN_KEYS.includes(plan) ? plan : "trial";
}

// Trial aur Basic dono ko basic formula milta hai; advanced/calcium locked preview.
export function dietTierForPlan(plan) {
  if (plan === "farmer") return "farmer";
  if (plan === "farm") return "farm";
  return "basic";
}

function toDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function daysLeftUntil(expiresAt, now) {
  if (!expiresAt) return null;
  return Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / DAY_MS));
}

/**
 * User ki current access state.
 * @returns {{plan:string, dietTier:string, active:boolean, expired:boolean,
 *   isTrial:boolean, isAdmin:boolean, daysLeft:number|null,
 *   expiresAt:string|null, needsTrialGrace:boolean}}
 *
 * Rules:
 * - Admin (ADMIN_EMAILS) hamesha active, Farm-level.
 * - Paid plan (basic/farmer/farm): planExpiresAt future mein ho to active.
 * - Trial: trialEndsAt future mein ho to active.
 * - Purane users jin ke paas plan fields hi nahi hain: unhein deploy ke baad
 *   pehli check par 3 din ka grace trial milta hai (needsTrialGrace=true,
 *   server usi waqt trialEndsAt = now + 3 din save kar deta hai).
 */
export function getUserAccess(user, now = new Date()) {
  const at = toDate(now) || new Date();

  if (user && isAdminEmail(user.email)) {
    return {
      plan: "farm",
      dietTier: "farm",
      active: true,
      expired: false,
      isTrial: false,
      isAdmin: true,
      daysLeft: null,
      expiresAt: null,
      needsTrialGrace: false,
    };
  }

  const plan = normalizePlan(user?.plan);

  if (plan !== "trial") {
    const expiresAt = toDate(user?.planExpiresAt);
    const active = Boolean(expiresAt && expiresAt.getTime() > at.getTime());
    return {
      plan,
      dietTier: dietTierForPlan(plan),
      active,
      expired: !active,
      isTrial: false,
      isAdmin: false,
      daysLeft: active ? daysLeftUntil(expiresAt, at) : 0,
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      needsTrialGrace: false,
    };
  }

  const trialEndsAt = toDate(user?.trialEndsAt);
  if (!trialEndsAt) {
    // Legacy user: abhi tak trial start hi nahi hua — grace trial.
    return {
      plan: "trial",
      dietTier: "basic",
      active: true,
      expired: false,
      isTrial: true,
      isAdmin: false,
      daysLeft: TRIAL_DAYS,
      expiresAt: null,
      needsTrialGrace: true,
    };
  }

  const active = trialEndsAt.getTime() > at.getTime();
  return {
    plan: "trial",
    dietTier: "basic",
    active,
    expired: !active,
    isTrial: true,
    isAdmin: false,
    daysLeft: active ? daysLeftUntil(trialEndsAt, at) : 0,
    expiresAt: trialEndsAt.toISOString(),
    needsTrialGrace: false,
  };
}

export function trialEndFrom(now = new Date()) {
  return new Date((toDate(now) || new Date()).getTime() + TRIAL_DAYS * DAY_MS);
}

/**
 * Admin ke plan set/extend karne par naye fields.
 * - trial: trial reset, ab se 3 din.
 * - paid: agar wahi plan abhi active hai to expiry se +30 din (extend),
 *   warna ab se +30 din.
 */
export function computePlanUpdate(user, plan, now = new Date()) {
  const at = toDate(now) || new Date();
  const target = normalizePlan(plan);

  if (target === "trial") {
    return { plan: "trial", trialEndsAt: trialEndFrom(at), planExpiresAt: null };
  }

  const currentExpiry = toDate(user?.planExpiresAt);
  const base =
    user?.plan === target && currentExpiry && currentExpiry.getTime() > at.getTime()
      ? currentExpiry
      : at;
  return {
    plan: target,
    planExpiresAt: new Date(base.getTime() + PLAN_DAYS * DAY_MS),
    // trialEndsAt purana hi rehne do (record ke liye), access paid plan se chalta hai
    trialEndsAt: toDate(user?.trialEndsAt) || null,
  };
}

export const PLAN_EXPIRED_MESSAGE =
  "Your free trial / plan has ended. Please upgrade your plan to continue scans and diet plans. Your saved animals and history are still available.";
