import assert from "node:assert/strict";
import { computePlanUpdate, getUserAccess, trialEndFrom } from "../lib/plans.js";

// Plan access unit checks (lib/plans.js)
const now = new Date("2026-12-17T12:00:00Z");
const day = 24 * 60 * 60 * 1000;
process.env.ADMIN_EMAILS = "admin@example.com";

// 1. New trial user: active, basic tier, 3 days left
let access = getUserAccess(
  { email: "a@b.com", plan: "trial", trialEndsAt: trialEndFrom(now) },
  now
);
assert.equal(access.active, true);
assert.equal(access.isTrial, true);
assert.equal(access.dietTier, "basic");
assert.equal(access.daysLeft, 3);
console.log("PASS: 1. Trial active (3 days, basic formula)");

// 2. Trial expired -> blocked
access = getUserAccess(
  { email: "a@b.com", plan: "trial", trialEndsAt: new Date(now - day) },
  now
);
assert.equal(access.active, false);
assert.equal(access.expired, true);
assert.equal(access.daysLeft, 0);
console.log("PASS: 2. Trial expired = blocked");

// 3. Legacy user (no plan fields) -> grace trial, needs save
access = getUserAccess({ email: "old@b.com", createdAt: new Date("2026-01-01") }, now);
assert.equal(access.active, true);
assert.equal(access.needsTrialGrace, true);
assert.equal(access.daysLeft, 3);
console.log("PASS: 3. Legacy user grace trial");

// 4. Paid farmer active -> farmer tier
access = getUserAccess(
  { email: "a@b.com", plan: "farmer", planExpiresAt: new Date(now.getTime() + 10 * day) },
  now
);
assert.equal(access.active, true);
assert.equal(access.dietTier, "farmer");
assert.equal(access.daysLeft, 10);
console.log("PASS: 4. Farmer plan active");

// 5. Paid plan expired -> blocked
access = getUserAccess(
  { email: "a@b.com", plan: "basic", planExpiresAt: new Date(now - day) },
  now
);
assert.equal(access.active, false);
assert.equal(access.expired, true);
console.log("PASS: 5. Paid plan expired = blocked");

// 6. Admin always farm-level active, even with expired trial
access = getUserAccess(
  { email: "Admin@Example.com", plan: "trial", trialEndsAt: new Date(now - 30 * day) },
  now
);
assert.equal(access.active, true);
assert.equal(access.isAdmin, true);
assert.equal(access.dietTier, "farm");
console.log("PASS: 6. Admin always active (farm)");

// 7. Admin set basic on expired user -> +30 days from now
let update = computePlanUpdate({ plan: "trial", trialEndsAt: new Date(now - day) }, "basic", now);
assert.equal(update.plan, "basic");
assert.equal(update.planExpiresAt.getTime(), now.getTime() + 30 * day);
console.log("PASS: 7. Admin activates Basic +30 days");

// 8. Admin extends same active plan -> from current expiry +30
const expiry = new Date(now.getTime() + 10 * day);
update = computePlanUpdate({ plan: "farmer", planExpiresAt: expiry }, "farmer", now);
assert.equal(update.planExpiresAt.getTime(), expiry.getTime() + 30 * day);
console.log("PASS: 8. Admin extends Farmer from expiry");

// 9. Upgrade basic -> farm while basic active -> fresh 30 days from now
update = computePlanUpdate({ plan: "basic", planExpiresAt: expiry }, "farm", now);
assert.equal(update.plan, "farm");
assert.equal(update.planExpiresAt.getTime(), now.getTime() + 30 * day);
console.log("PASS: 9. Upgrade to Farm = 30 days from now");

// 10. Trial reset
update = computePlanUpdate({ plan: "basic", planExpiresAt: new Date(now - day) }, "trial", now);
assert.equal(update.plan, "trial");
assert.equal(update.trialEndsAt.getTime(), now.getTime() + 3 * day);
assert.equal(update.planExpiresAt, null);
console.log("PASS: 10. Trial reset (3 days)");

console.log("\nAll 10 plan access tests passed!");
