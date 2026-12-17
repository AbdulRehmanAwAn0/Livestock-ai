import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { identifyAnimal } from "@/lib/ai";
import { calculateDietPlan } from "@/lib/diet";
import { scanIdentifySchema, scanSaveSchema } from "@/lib/validators";
import Animal from "@/models/Animal";
import { PLAN_EXPIRED_MESSAGE } from "@/lib/plans";
import Scan from "@/models/Scan";

const DAILY_SCAN_LIMIT = 20;

function getStartOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// Current user ke scans list karne ke liye (pagination + species/goal filter)
export async function GET(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(20, Math.max(1, Number.parseInt(searchParams.get("limit") || "6", 10) || 6));
    const species = searchParams.get("species") || "all";
    const goal = searchParams.get("goal") || "all";

    const query = { userId: user.id };
    if (species === "cow" || species === "buffalo") {
      query.species = species;
    }
    if (goal === "milk" || goal === "breeding" || goal === "weight") {
      query["formData.goal"] = goal;
    }

    await connectDB();
    const [total, rawScans] = await Promise.all([
      Scan.countDocuments(query),
      Scan.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    const scans = rawScans.map((s) => ({
      id: String(s._id),
      species: s.species,
      breed: s.breed,
      confidence: s.confidence,
      manualFallbackUsed: s.manualFallbackUsed,
      thumbnail: s.thumbnail,
      formData: s.formData,
      dietPlan: s.dietPlan,
      feedback: s.feedback,
      createdAt: s.createdAt,
    }));

    return NextResponse.json({
      scans,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("GET /api/scans error:", error);
    return NextResponse.json(
      { error: "Failed to load scans." },
      { status: 500 }
    );
  }
}

// Main AI & Diet pipeline:
// mode = "identify" -> login check -> file check -> daily limit -> Gemini AI
// mode = "save" -> login check -> daily limit -> Zod check -> diet.js -> MongoDB save
export async function POST(request) {
  try {
    // 1. Login check (baghair login 401)
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();

    // Plan gating: trial/plan khatam ho to scan identify aur diet plan dono
    // band (402). Saved animals/history phir bhi dekh sakte hain.
    if (!user.access?.active) {
      return NextResponse.json(
        { error: PLAN_EXPIRED_MESSAGE, code: "PLAN_EXPIRED", upgradeUrl: "/pricing" },
        { status: 402 }
      );
    }

    if (body?.mode === "identify") {
      // 2. File validation (JPG/PNG, max 5 MB) — AI call se pehle
      const parsed = scanIdentifySchema.safeParse(body);
      if (!parsed.success) {
        const firstError = parsed.error.issues[0]?.message || "Invalid image.";
        return NextResponse.json({ error: firstError }, { status: 400 });
      }

      await connectDB();

      // 3. Daily limit check (20 scans/day/user)
      const todayCount = await Scan.countDocuments({
        userId: user.id,
        createdAt: { $gte: getStartOfToday() },
      });
      if (todayCount >= DAILY_SCAN_LIMIT) {
        return NextResponse.json(
          {
            error:
              "Daily scan limit reached (20 scans/day). Please try again tomorrow.",
          },
          { status: 429 }
        );
      }

      // 4 & 5. Gemini Vision AI call
      const prediction = await identifyAnimal(
        parsed.data.imageBase64,
        parsed.data.mimeType
      );

      // 6. Confidence < 0.6 ya species unknown ho to manual fallback flag true
      const needsManualFallback =
        prediction.confidence < 0.6 || prediction.species === "unknown";

      return NextResponse.json({
        prediction,
        needsManualFallback,
        remainingToday: Math.max(0, DAILY_SCAN_LIMIT - todayCount),
      });
    }

    if (body?.mode === "save") {
      const parsed = scanSaveSchema.safeParse(body);
      if (!parsed.success) {
        const firstError =
          parsed.error.issues[0]?.message || "Invalid scan form data.";
        return NextResponse.json({ error: firstError }, { status: 400 });
      }

      await connectDB();

      // Daily limit re-check
      const todayCount = await Scan.countDocuments({
        userId: user.id,
        createdAt: { $gte: getStartOfToday() },
      });
      if (todayCount >= DAILY_SCAN_LIMIT) {
        return NextResponse.json(
          {
            error:
              "Daily scan limit reached (20 scans/day). Please try again tomorrow.",
          },
          { status: 429 }
        );
      }

      const { animalId, thumbnail, aiResult, manualFallbackUsed, formData } =
        parsed.data;

      if (formData.gender === "male") {
        formData.milkLitresPerDay = 0;
        formData.isPregnant = false;
      }

      // Agar animalId diya ho to verify karein ke wo isi user ka hai
      let validAnimalId = null;
      if (animalId && mongoose.Types.ObjectId.isValid(animalId)) {
        const ownedAnimal = await Animal.findOne({
          _id: animalId,
          userId: user.id,
        })
          .select("_id")
          .lean();
        if (ownedAnimal) {
          validAnimalId = ownedAnimal._id;
        }
      }

      // 7. Hamara apna diet rule-engine (lib/diet.js)
      const dietPlan = calculateDietPlan(formData, { tier: user.access.dietTier });

      // 8. Database mein save karein
      const scan = await Scan.create({
        userId: user.id,
        animalId: validAnimalId,
        thumbnail,
        species: manualFallbackUsed ? formData.species : aiResult.species,
        breed: manualFallbackUsed ? formData.breed : aiResult.breed,
        confidence: aiResult.confidence,
        visibleFeatures: aiResult.visibleFeatures,
        warning: aiResult.warning,
        manualFallbackUsed,
        formData,
        dietPlan,
        aiModel: manualFallbackUsed && aiResult.confidence === 0 ? "manual-entry" : process.env.AI_MODEL || "gemini-2.5-flash",
        feedback: null,
      });

      return NextResponse.json(
        {
          scan: {
            id: String(scan._id),
            species: scan.species,
            breed: scan.breed,
            confidence: scan.confidence,
            visibleFeatures: scan.visibleFeatures,
            warning: scan.warning,
            manualFallbackUsed: scan.manualFallbackUsed,
            thumbnail: scan.thumbnail,
            formData: scan.formData,
            dietPlan: scan.dietPlan,
            aiModel: scan.aiModel,
            feedback: scan.feedback,
            createdAt: scan.createdAt,
          },
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { error: "Invalid scan request mode." },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/scans error:", error);
    return NextResponse.json(
      {
        error:
          error.message ||
          "Could not process scan right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
