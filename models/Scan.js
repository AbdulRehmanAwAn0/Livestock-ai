import mongoose from "mongoose";
import { ALL_BREEDS, GENDER_OPTIONS } from "@/lib/constants";

// Scan schema: har AI scan + diet plan + user feedback ko database mein save karta hai
const ScanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  animalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Animal",
    default: null,
  },
  // Chhoti compressed thumbnail (data URL) taake MongoDB document halka rahe
  thumbnail: {
    type: String,
    default: "",
  },
  species: {
    type: String,
    enum: ["cow", "buffalo", "unknown"],
    required: true,
  },
  breed: {
    type: String,
    enum: ALL_BREEDS,
    required: true,
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    required: true,
  },
  visibleFeatures: {
    type: [String],
    default: [],
  },
  warning: {
    type: String,
    default: "",
  },
  manualFallbackUsed: {
    type: Boolean,
    default: false,
  },
  formData: {
    species: { type: String, enum: ["cow", "buffalo"], required: true },
    breed: { type: String, enum: ALL_BREEDS, required: true },
    gender: { type: String, enum: GENDER_OPTIONS, required: true },
    ageYears: { type: Number, required: true },
    weightKg: { type: Number, required: true },
    milkLitresPerDay: { type: Number, default: 0 },
    isPregnant: { type: Boolean, default: false },
    goal: { type: String, enum: ["milk", "breeding", "weight"], required: true },
  },
  dietPlan: {
    dryMatterKg: { type: Number, required: true },
    wandaKg: { type: Number, required: true },
    greenFodderKg: { type: Number, required: true },
    bhusaKg: { type: Number, required: true },
    mineralGrams: { type: Number, required: true },
    // Plan tier jis par ye plan bana: basic / farmer (advanced) / farm (+calcium/vitamin)
    tier: { type: String, enum: ["basic", "farmer", "farm"], default: "basic" },
    lactationStage: { type: String, default: null },
    calciumGrams: { type: Number, default: null },
    vitaminGrams: { type: Number, default: null },
    saltGrams: { type: Number, default: null },
    advancedNotes: { type: [String], default: [] },
    lockedFeatures: {
      type: [
        {
          key: { type: String },
          label: { type: String },
          requiredPlan: { type: String },
          _id: false,
        },
      ],
      default: [],
    },
    notes: { type: [String], default: [] },
    disclaimer: { type: String, required: true },
  },
  aiModel: {
    type: String,
    default: "gemini-2.5-flash",
  },
  feedback: {
    type: String,
    enum: ["yes", "no", null],
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

export default mongoose.models.Scan || mongoose.model("Scan", ScanSchema);
