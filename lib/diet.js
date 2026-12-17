// Round helper: 1 decimal place tak clean value (e.g., 12.35 -> 12.4)
function round1(value) {
  return Math.round((value + 1e-9) * 10) / 10;
}

/**
 * Rule-based daily diet calculator for Cow and Buffalo, plan tiers ke sath:
 *   basic  (Trial / Basic Rs 5,000): asal v1 formula, bilkul unchanged.
 *   farmer (Rs 9,000): advanced stage-aware formula — lactation stage
 *     (milk level se proxy: >12 L early/high, 7-12 mid, 1-6 late, 0 dry),
 *     pregnancy extra, body-condition proxy (weight vs milk), safe caps
 *     (wanda DM ke 60% se zyada nahi).
 *   farm   (Rs 16,000): farmer formula + calcium (DCP) aur vitamin/mineral
 *     ki tafseeli recommendation.
 * Note: Ye deterministic formulas hain — LLM se koi quantity invent nahi hoti.
 *
 * @param {object} input  animal details (species, gender, weightKg, ...)
 * @param {string|{tier?:string, planTier?:string}} [options] plan tier
 */
export function calculateDietPlan(input, options = {}) {
  const tierRaw =
    typeof options === "string" ? options : options?.tier || options?.planTier || input?.planTier || input?.tier;
  const tier = tierRaw === "farmer" || tierRaw === "farm" ? tierRaw : "basic";
  const advanced = tier !== "basic";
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

  // Advanced (Farmer/Farm): lactation stage milk level se andaza.
  // Asal "days in milk" hamare paas nahi, is liye milk yield hi proxy hai.
  const lactationStage = !isLactating
    ? "dry"
    : safeMilk > 12
      ? "early"
      : safeMilk >= 7
        ? "mid"
        : "late";

  let dmPercent = isLactating ? 0.03 : 0.025;
  const advancedNotes = [];
  if (advanced) {
    // Early/high yield ko zyada DM chahiye, late lactation mein thoda kam
    // taake janwar over-fat na ho; dry pregnant ko darmiyana.
    if (lactationStage === "early") dmPercent = 0.032;
    else if (lactationStage === "late") dmPercent = 0.028;
    else if (lactationStage === "dry" && gender === "female" && isPregnant) dmPercent = 0.027;
    advancedNotes.push(
      `Advanced formula: lactation stage "${lactationStage}" (from ${safeMilk} L/day milk), dry matter set at ${(dmPercent * 100).toFixed(1)}% of body weight.`
    );
  }
  const dryMatterKg = safeWeight * dmPercent;

  // 2. Wanda / Concentrate (kg/day):
  // Har janwar ko body maintenance ke liye 1.5 kg wanda + har 2.5 litre doodh par 1 kg.
  // Agar goal "weight" (meat/weight gain) ho to +1 kg extra wanda.
  let wandaKg = 1.5 + safeMilk / 2.5;
  if (effectiveGoal === "weight") {
    wandaKg += 1.0;
  }

  if (advanced) {
    // Stage-aware wanda adjustment (chhoti, mehfooz tabdeelian)
    if (lactationStage === "early") {
      wandaKg += 0.5;
      advancedNotes.push("Early/high-yield stage: +0.5 kg wanda for peak milk support.");
    } else if (lactationStage === "mid") {
      wandaKg += 0.25;
      advancedNotes.push("Mid lactation: +0.25 kg wanda to hold milk yield steady.");
    }
    // Pregnancy: hamare paas months nahi hain; pregnant flag par late-pregnancy
    // support ke tor par +0.5 kg, note mein vet se stage confirm karne ko kaha hai.
    if (gender === "female" && isPregnant) {
      wandaKg += 0.5;
      advancedNotes.push(
        "Pregnant: +0.5 kg wanda as late-pregnancy (last 2 months) support — confirm pregnancy stage with your vet; if early pregnancy, this extra can be skipped."
      );
    }
    // Body-condition proxy: halka janwar + zyada doodh = condition girne ka risk;
    // bhari janwar + kam doodh = over-fat hone ka risk.
    if (isLactating && safeWeight < 320 && safeMilk >= 8) {
      wandaKg += 0.3;
      advancedNotes.push("Light body with high milk: +0.3 kg wanda to protect body condition.");
    } else if (safeWeight > 560 && safeMilk <= 6 && effectiveGoal !== "weight") {
      wandaKg = Math.max(1.0, wandaKg - 0.3);
      advancedNotes.push("Heavy body with low milk: wanda trimmed by 0.3 kg to avoid over-fattening.");
    }
    // Safety cap: wanda ka dry matter kul DM ke 60% se zyada kabhi nahi
    // (zyada concentrate se acidosis ka risk hota hai).
    const wandaCapKg = (dryMatterKg * 0.6) / 0.9;
    if (wandaKg > wandaCapKg) {
      wandaKg = wandaCapKg;
      advancedNotes.push("Wanda capped at a safe level (60% of dry matter) to protect digestion.");
    }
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
  // Farm tier par zyada doodh wale janwar ko mineral thoda zyada.
  const mineralGrams = tier === "farm" && safeMilk > 10 ? 100 : 75;

  // 5. Farm tier: calcium + vitamin recommendation (rule-based, capped).
  // Calcium (DCP / calcium supplement): base 50 g + har litre doodh par 5 g,
  // pregnant par +20 g, zyada se zyada 150 g/day.
  // Vitamin premix (A/D/E): base 25 g + har litre par 1 g, max 50 g/day.
  // Namak (salt): wazan ke hisab se 30-50 g/day.
  let calciumGrams = null;
  let vitaminGrams = null;
  let saltGrams = null;
  if (tier === "farm") {
    calciumGrams = Math.min(150, Math.round(50 + safeMilk * 5 + (gender === "female" && isPregnant ? 20 : 0)));
    vitaminGrams = Math.min(50, Math.round(25 + safeMilk));
    saltGrams = Math.min(50, Math.max(30, Math.round(safeWeight / 10)));
    advancedNotes.push(
      `Farm plan: calcium (DCP) ${calciumGrams} g/day and vitamin premix (A/D/E) ${vitaminGrams} g/day — mix into wanda. Do not exceed these amounts; excess calcium/vitamins can harm the animal.`
    );
  }

  // Basic/Trial par locked preview: kya upgrade par milega (amounts chhupi hui)
  const lockedFeatures =
    tier === "basic"
      ? [
          { key: "advancedFormula", label: "Advanced stage-aware feed formula", requiredPlan: "Farmer (Rs 9,000/month)" },
          { key: "calciumVitamin", label: "Calcium & vitamin recommendation", requiredPlan: "Farm (Rs 16,000/month)" },
        ]
      : tier === "farmer"
        ? [
            { key: "calciumVitamin", label: "Calcium & vitamin recommendation", requiredPlan: "Farm (Rs 16,000/month)" },
          ]
        : [];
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
    tier === "farm"
      ? "This is general feeding guidance only, including calcium/vitamin amounts. Consult a qualified veterinary doctor if the animal is sick, off-feed, or before starting any supplement for a pregnant animal."
      : "This is general feeding guidance only. Consult a qualified veterinary doctor if the animal is sick or off-feed.";

  return {
    dryMatterKg: round1(dryMatterKg),
    wandaKg: round1(wandaKg),
    greenFodderKg: round1(greenFodderKg),
    bhusaKg: round1(bhusaKg),
    mineralGrams,
    tier,
    lactationStage: advanced ? lactationStage : null,
    calciumGrams,
    vitaminGrams,
    saltGrams,
    advancedNotes,
    lockedFeatures,
    notes: [...notes, ...advancedNotes],
    disclaimer,
  };
}
