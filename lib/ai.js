import { ALL_BREEDS } from "@/lib/constants";
import { aiPredictionSchema } from "@/lib/validators";

// System prompt: Gemini ko strict instructions deta hai ke sirf cow/buffalo pehchane
// aur sirf fixed breed list + exact JSON shape mein jawab de.
const SYSTEM_PROMPT = `You are a Pakistani dairy livestock vision expert.
Your job is to inspect the photo and identify whether it shows a cow or a buffalo, and predict its breed.

Rules:
1. Allowed "species" values: "cow", "buffalo", or "unknown".
2. Allowed "breed" values ONLY: ${ALL_BREEDS.join(", ")}.
   - Cow breeds: Sahiwal, Cholistani, Dhani, Friesian, Friesian Cross, Sahiwal Cross, Cholistani Cross, Brahman, Kankrej, Sibbi, Tharparkar.
   - Buffalo breeds: Nili-Ravi, Kundi, Murrah, Surti.
   - If unsure of exact breed, use "Mixed/Unknown".
3. If the photo does NOT show a cow or buffalo (for example: goat, sheep, person, object) OR the photo is too blurry, dark, or unclear, set "species" to "unknown", "breed" to "Mixed/Unknown", "confidence" below 0.4, and explain the issue in "warning".
4. Never claim or estimate exact age from a photo.
5. Return ONLY valid JSON matching this exact structure:
{
  "species": "cow" | "buffalo" | "unknown",
  "breed": "<one breed from allowed list>",
  "confidence": <number between 0.0 and 1.0>,
  "visibleFeatures": ["short visual cue 1", "short visual cue 2"],
  "warning": "<short warning string or empty string>"
}`;

// Agar model markdown code block (```json ... ```) bhej de to usay saaf karna
function extractJsonText(rawText) {
  const trimmed = String(rawText || "").trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

// Gemini REST API ko ek request bhejna
async function callGeminiOnce({ apiKey, model, cleanBase64, mimeType }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: "Identify the animal in this image and return ONLY the required JSON object.",
            },
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    console.error("Gemini API error:", response.status, errorBody);
    throw new Error(
      "AI service could not analyze the photo right now. Please try again or use manual entry."
    );
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error("AI returned an empty response.");
  }

  const parsedJson = JSON.parse(extractJsonText(rawText));
  const validated = aiPredictionSchema.safeParse(parsedJson);

  if (!validated.success) {
    throw new Error("AI response did not match the expected format.");
  }

  return validated.data;
}

/**
 * Photo ko Gemini Vision API par bhej kar structured JSON result nikalta hai.
 * JSON/Zod validation fail ho to 1 dafa retry karta hai, phir clean error throw karta hai.
 *
 * @param {string} imageBase64
 * @param {string} mimeType
 * @returns {Promise<{
 *   species: "cow" | "buffalo" | "unknown",
 *   breed: string,
 *   confidence: number,
 *   visibleFeatures: string[],
 *   warning: string
 * }>}
 */
export async function identifyAnimal(imageBase64, mimeType = "image/jpeg") {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.AI_MODEL || "gemini-3.5-flash-lite";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  if (!imageBase64 || typeof imageBase64 !== "string") {
    throw new Error("Valid image data is required.");
  }

  // Agar data:image/... prefix laga ho to hata dein
  const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "");

  let lastError = null;

  // Max 2 attempts: pehli bar JSON/format ghalat aaye to 1 retry
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await callGeminiOnce({
        apiKey,
        model,
        cleanBase64,
        mimeType,
      });
    } catch (error) {
      lastError = error;
      // Agar API key missing ya HTTP error ho to retry ka faida nahi
      if (
        error.message.includes("AI service could not analyze") ||
        error.message.includes("not configured")
      ) {
        break;
      }
    }
  }

  throw new Error(
    lastError?.message ||
      "Unable to identify animal from this photo. Please try another photo or enter details manually."
  );
}
