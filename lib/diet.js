// Round helper: 1 decimal place tak clean value (e.g., 12.35 -> 12.4)
function round1(value) {
  return Math.round((value + 1e-9) * 10) / 10;
}

/**
 * Rule-based daily diet calculator (v1) for Cow and Buffalo.
 * Note: Ye deterministic formulas hain — LLM se koi quantity invent nahi hoti.
 *
 * @param {object} input
 * @returns {{
 *   dryMatterKg: number,
 *   wandaKg: number,
 *   greenFodderKg: number,
 *   bhusaKg: number,
 *   mineralGrams: number,
 *   notes: string[],
 *   disclaimer: string
 * }}
 */
export function calculateDietPlan(input) {
  const {
    species = "cow",
    breed = "Mixed/Unknown",
    gender = "female",
    ageYears = 4,
    weightKg = 400,
    milkLitresPerDay = 0,
    isPregnant = false,
    goal = "milk",
  } = input || {};

  // "Increase Milk" is only for female animals: legacy male+milk records
  // are treated as weight gain, same as the forms auto-switch.
  const effectiveGoal = gender === "male" && goal === "milk" ? "weight" : goal;

  const safeWeight = Math.max(20, Number(weightKg) || 400);
  const safeMilk =
    gender === "female" ? Math.max(0, Number(milkLitresPerDay) || 0) : 0;

  // 1. Dry Matter (DM) requirement:
  // Doodh dene wali female ko zyada khurak chahiye hoti hai (wazan ka 3%),
  // baqi janwaron (dry/male) ke liye wazan ka 2.5% rozana DM kafi hota hai.
  const isLactating = gender === "female" && safeMilk > 0;
  const dmPercent = isLactating ? 0.03 : 0.025;
  const dryMatterKg = safeWeight * dmPercent;

  // 2. Wanda / Concentrate (kg/day):
  // Har janwar ko body maintenance ke liye 1.5 kg wanda + har 2.5 litre doodh par 1 kg.
  // Agar goal "weight" (meat/weight gain) ho to +1 kg extra wanda.
  let wandaKg = 1.5 + safeMilk / 2.5;
  if (effectiveGoal === "weight") {
    wandaKg += 1.0;
  }

  // Wanda mein takreeban 90% dry matter hota hai (10% moisture).
  const wandaDmKg = wandaKg * 0.9;

  // 3. Baqi Dry Matter ko Green Fodder (60%) aur Bhusa (40%) se pura karna:
  // Math.max(0, ...) is liye ke agar janwar bohot chhota ho to negative value na aaye.
  const remainingDmKg = Math.max(0, dryMatterKg - wandaDmKg);
  const greenDmKg = remainingDmKg * 0.6;
  const bhusaDmKg = remainingDmKg * 0.4;

  // Fresh weight (as-fed kg) nikalna:
  // - Green fodder (barseem/jowar/makai) mein ~20% dry matter hota hai -> DM / 0.20
  // - Bhusa (wheat straw) sukha hota hai, ~90% dry matter hota hai -> DM / 0.90
  const greenFodderKg = greenDmKg / 0.2;
  const bhusaKg = bhusaDmKg / 0.9;

  // 4. Mineral mixture aur practical feeding notes:
  const mineralGrams = 75;
  const notes = [
    "Provide clean, fresh drinking water at all times (milking animals need 60-90 L/day).",
    "Divide wanda into 2 equal meals (morning and evening) for better digestion.",
  ];

  if (species === "buffalo") {
    notes.push(
      `Buffalo (${breed}) milk has higher fat; ensure steady green fodder and mineral intake.`
    );
  }

  if (effectiveGoal === "breeding") {
    notes.push(
      "Breeding goal: keep body condition moderate — avoid over-fattening as excess fat reduces fertility."
    );
  } else if (effectiveGoal === "weight") {
    notes.push(
      "Weight gain goal: +1 kg extra wanda added; introduce feed increases gradually over 5-7 days."
    );
  } else if (effectiveGoal === "milk") {
    notes.push(
      "Milk goal: feed wanda at milking time and maintain consistent fodder quality."
    );
  }

  if (gender === "female" && isPregnant) {
    notes.push(
      "Pregnant animal: maintain mineral mixture daily and consult a vet for late-pregnancy ration adjustments."
    );
  }

  if (Number(ageYears) < 1.5) {
    notes.push(
      "Young animal: adjust roughage gradually according to rumen development."
    );
  }

  const disclaimer =
    "This is general feeding guidance only. Consult a qualified veterinary doctor if the animal is sick or off-feed.";

  return {
    dryMatterKg: round1(dryMatterKg),
    wandaKg: round1(wandaKg),
    greenFodderKg: round1(greenFodderKg),
    bhusaKg: round1(bhusaKg),
    mineralGrams,
    notes,
    disclaimer,
  };
}
