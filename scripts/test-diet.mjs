import assert from "node:assert/strict";
import { calculateDietPlan } from "../lib/diet.js";

// 5 hand-checkable test cases for lib/diet.js
const testCases = [
  {
    title: "1. Milking Sahiwal Cow (400 kg, 10 L milk, goal: milk)",
    input: {
      species: "cow",
      breed: "Sahiwal",
      gender: "female",
      ageYears: 5,
      weightKg: 400,
      milkLitresPerDay: 10,
      isPregnant: false,
      goal: "milk",
    },
    // Hand math:
    // DM = 400 * 0.03 = 12.0 kg
    // Wanda = 1.5 + 10/2.5 = 5.5 kg -> Wanda DM = 5.5 * 0.9 = 4.95 kg
    // Remaining DM = 12.0 - 4.95 = 7.05 kg
    // Green DM = 7.05 * 0.6 = 4.23 kg -> Green = 4.23 / 0.2 = 21.15 -> 21.2 kg
    // Bhusa DM = 7.05 * 0.4 = 2.82 kg -> Bhusa = 2.82 / 0.9 = 3.13 -> 3.1 kg
    expected: {
      dryMatterKg: 12.0,
      wandaKg: 5.5,
      greenFodderKg: 21.2,
      bhusaKg: 3.1,
      mineralGrams: 75,
    },
  },
  {
    title: "2. High-Yield Nili-Ravi Buffalo (550 kg, 15 L milk, goal: milk)",
    input: {
      species: "buffalo",
      breed: "Nili-Ravi",
      gender: "female",
      ageYears: 6,
      weightKg: 550,
      milkLitresPerDay: 15,
      isPregnant: false,
      goal: "milk",
    },
    // Hand math:
    // DM = 550 * 0.03 = 16.5 kg
    // Wanda = 1.5 + 15/2.5 = 7.5 kg -> Wanda DM = 6.75 kg
    // Remaining DM = 16.5 - 6.75 = 9.75 kg
    // Green = (9.75 * 0.6) / 0.2 = 29.25 -> 29.3 kg
    // Bhusa = (9.75 * 0.4) / 0.9 = 4.333 -> 4.3 kg
    expected: {
      dryMatterKg: 16.5,
      wandaKg: 7.5,
      greenFodderKg: 29.3,
      bhusaKg: 4.3,
      mineralGrams: 75,
    },
  },
  {
    title: "3. Male Bull for Fattening (360 kg, goal: weight)",
    input: {
      species: "cow",
      breed: "Cholistani",
      gender: "male",
      ageYears: 2.5,
      weightKg: 360,
      milkLitresPerDay: 0,
      isPregnant: false,
      goal: "weight",
    },
    // Hand math:
    // DM = 360 * 0.025 = 9.0 kg
    // Wanda = 1.5 + 1.0 = 2.5 kg -> Wanda DM = 2.25 kg
    // Remaining DM = 9.0 - 2.25 = 6.75 kg
    // Green = (6.75 * 0.6) / 0.2 = 20.25 -> 20.3 kg
    // Bhusa = (6.75 * 0.4) / 0.9 = 3.0 kg
    expected: {
      dryMatterKg: 9.0,
      wandaKg: 2.5,
      greenFodderKg: 20.3,
      bhusaKg: 3.0,
      mineralGrams: 75,
    },
  },
  {
    title: "4. Dry Pregnant Cow (440 kg, 0 L milk, pregnant, goal: breeding)",
    input: {
      species: "cow",
      breed: "Sahiwal Cross",
      gender: "female",
      ageYears: 5,
      weightKg: 440,
      milkLitresPerDay: 0,
      isPregnant: true,
      goal: "breeding",
    },
    // Hand math:
    // DM = 440 * 0.025 = 11.0 kg
    // Wanda = 1.5 kg -> Wanda DM = 1.35 kg
    // Remaining DM = 11.0 - 1.35 = 9.65 kg
    // Green = (9.65 * 0.6) / 0.2 = 28.95 -> 29.0 kg
    // Bhusa = (9.65 * 0.4) / 0.9 = 4.288 -> 4.3 kg
    expected: {
      dryMatterKg: 11.0,
      wandaKg: 1.5,
      greenFodderKg: 29.0,
      bhusaKg: 4.3,
      mineralGrams: 75,
    },
  },
  {
    title: "5. Young Buffalo Heifer (200 kg, 0 L milk, goal: breeding)",
    input: {
      species: "buffalo",
      breed: "Kundi",
      gender: "female",
      ageYears: 1.5,
      weightKg: 200,
      milkLitresPerDay: 0,
      isPregnant: false,
      goal: "breeding",
    },
    // Hand math:
    // DM = 200 * 0.025 = 5.0 kg
    // Wanda = 1.5 kg -> Wanda DM = 1.35 kg
    // Remaining DM = 5.0 - 1.35 = 3.65 kg
    // Green = (3.65 * 0.6) / 0.2 = 10.95 -> 11.0 kg
    // Bhusa = (3.65 * 0.4) / 0.9 = 1.622 -> 1.6 kg
    expected: {
      dryMatterKg: 5.0,
      wandaKg: 1.5,
      greenFodderKg: 11.0,
      bhusaKg: 1.6,
      mineralGrams: 75,
    },
  },
];

for (const tc of testCases) {
  const result = calculateDietPlan(tc.input);
  assert.equal(result.dryMatterKg, tc.expected.dryMatterKg, `${tc.title} DM`);
  assert.equal(result.wandaKg, tc.expected.wandaKg, `${tc.title} wanda`);
  assert.equal(result.greenFodderKg, tc.expected.greenFodderKg, `${tc.title} green`);
  assert.equal(result.bhusaKg, tc.expected.bhusaKg, `${tc.title} bhusa`);
  assert.equal(result.mineralGrams, tc.expected.mineralGrams, `${tc.title} mineral`);
  assert.ok(result.notes.length >= 2, `${tc.title} notes`);
  assert.ok(result.disclaimer.length > 0, `${tc.title} disclaimer`);

  console.log(`PASS: ${tc.title}`);
  console.log(
    `   -> DM: ${result.dryMatterKg} kg | Wanda: ${result.wandaKg} kg | Green: ${result.greenFodderKg} kg | Bhusa: ${result.bhusaKg} kg | Mineral: ${result.mineralGrams} g`
  );
}

console.log("\nAll 5 diet engine tests passed!");

// ---- Plan tiers: Farmer advanced formula + Farm calcium/vitamin ----
const sahiwal = testCases[0].input; // 400 kg, 10 L, milk goal

const basic = calculateDietPlan(sahiwal);
assert.equal(basic.tier, "basic");
assert.equal(basic.calciumGrams, null, "basic calcium locked");
assert.equal(basic.lockedFeatures.length, 2, "basic locked preview rows");

const farmer = calculateDietPlan(sahiwal, { tier: "farmer" });
// Mid lactation (10 L): DM 3% = 12.0, wanda 5.5 + 0.25 = 5.75 -> 5.8
// Green: (12 - 5.75*0.9) * 0.6 / 0.2 = 20.475 -> 20.5 ; Bhusa: *0.4/0.9 = 3.0
assert.equal(farmer.tier, "farmer");
assert.equal(farmer.lactationStage, "mid");
assert.equal(farmer.dryMatterKg, 12.0, "farmer DM");
assert.equal(farmer.wandaKg, 5.8, "farmer wanda");
assert.equal(farmer.greenFodderKg, 20.5, "farmer green");
assert.equal(farmer.bhusaKg, 3.0, "farmer bhusa");
assert.equal(farmer.calciumGrams, null, "farmer calcium still locked");
assert.equal(farmer.lockedFeatures.length, 1, "farmer locked calcium row");
console.log("PASS: 6. Farmer advanced formula (mid lactation)");

const farm = calculateDietPlan(sahiwal, { tier: "farm" });
assert.equal(farm.wandaKg, farmer.wandaKg, "farm uses farmer formula");
assert.equal(farm.calciumGrams, 100, "farm calcium 50 + 10L*5");
assert.equal(farm.vitaminGrams, 35, "farm vitamin 25 + 10L");
assert.equal(farm.saltGrams, 40, "farm salt 400kg/10");
assert.equal(farm.lockedFeatures.length, 0, "farm nothing locked");
console.log("PASS: 7. Farm calcium/vitamin/salt");

const early = calculateDietPlan(testCases[1].input, "farmer"); // 550 kg, 15 L
assert.equal(early.lactationStage, "early");
assert.equal(early.dryMatterKg, 17.6, "early DM 3.2%");
assert.equal(early.wandaKg, 8.0, "early wanda 7.5 + 0.5");
console.log("PASS: 8. Farmer early/high-yield stage");

const pregnant = calculateDietPlan(testCases[3].input, { tier: "farmer" }); // dry pregnant 440 kg
assert.equal(pregnant.dryMatterKg, 11.9, "dry pregnant DM 2.7%");
assert.equal(pregnant.wandaKg, 2.0, "pregnant wanda 1.5 + 0.5");
console.log("PASS: 9. Farmer pregnancy extra");

const capped = calculateDietPlan(
  { species: "cow", breed: "Friesian", gender: "female", ageYears: 5, weightKg: 300, milkLitresPerDay: 30, isPregnant: false, goal: "milk" },
  { tier: "farm" }
);
assert.equal(capped.wandaKg, 6.4, "wanda safety cap 60% of DM");
assert.equal(capped.calciumGrams, 150, "calcium cap 150g");
assert.equal(capped.vitaminGrams, 50, "vitamin cap 50g");
assert.ok(capped.greenFodderKg >= 0 && capped.bhusaKg >= 0, "no negative fodder");
console.log("PASS: 10. Safety caps (wanda/calcium/vitamin)");

console.log("\nAll diet tier tests passed!");
