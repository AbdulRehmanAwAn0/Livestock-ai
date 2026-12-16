import { z } from "zod";
import { ALL_BREEDS, GENDER_OPTIONS, SPECIES_OPTIONS } from "@/lib/constants";

// Register form validation schema
export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100, "Password is too long."),
});

// Login form validation schema
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

// Animal create/update validation schema
export const animalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Animal name is required.")
    .max(80, "Animal name is too long."),
  species: z.enum(SPECIES_OPTIONS, {
    error: "Species must be cow or buffalo.",
  }),
  breed: z.enum(ALL_BREEDS, {
    error: "Please select a valid breed.",
  }),
  gender: z.enum(GENDER_OPTIONS, {
    error: "Gender must be female or male.",
  }),
  ageYears: z.coerce
    .number({ error: "Age must be a number." })
    .min(0, "Age cannot be negative.")
    .max(30, "Age must be 30 years or less."),
  weightKg: z.coerce
    .number({ error: "Weight must be a number." })
    .min(20, "Weight must be at least 20 kg.")
    .max(1500, "Weight must be 1500 kg or less."),
  milkLitresPerDay: z.coerce
    .number({ error: "Milk yield must be a number." })
    .min(0, "Milk yield cannot be negative.")
    .max(80, "Milk yield must be 80 litres/day or less.")
    .default(0),
  isPregnant: z.boolean().default(false),
  goal: z.enum(["milk", "breeding", "weight"], {
    error: "Goal must be milk, breeding, or weight.",
  }),
});

// Gemini Vision AI response validation schema
export const aiPredictionSchema = z.object({
  species: z.enum(["cow", "buffalo", "unknown"]),
  breed: z.enum(ALL_BREEDS),
  confidence: z.number().min(0).max(1),
  visibleFeatures: z.array(z.string()).default([]),
  warning: z
    .string()
    .nullable()
    .optional()
    .transform((val) => val ?? ""),
});

// Scan step 1: image upload validation (sirf JPG/PNG, max 5 MB)
export const scanIdentifySchema = z.object({
  mode: z.literal("identify"),
  imageBase64: z.string().min(10, "Please upload a valid photo."),
  mimeType: z.enum(["image/jpeg", "image/png"], {
    error: "Only JPG and PNG images are allowed.",
  }),
  fileSizeBytes: z
    .number()
    .positive("Invalid file size.")
    .max(5 * 1024 * 1024, "Image must be 5 MB or smaller."),
});

// Scan step 2: animal form + diet save validation
export const scanSaveSchema = z.object({
  mode: z.literal("save"),
  animalId: z.string().nullable().optional(),
  thumbnail: z.string().max(300000).optional().default(""),
  aiResult: z.object({
    species: z.enum(["cow", "buffalo", "unknown"]),
    breed: z.enum(ALL_BREEDS),
    confidence: z.number().min(0).max(1),
    visibleFeatures: z.array(z.string()).default([]),
    warning: z.string().default(""),
  }),
  manualFallbackUsed: z.boolean().default(false),
  formData: z.object({
    species: z.enum(SPECIES_OPTIONS, {
      error: "Please select cow or buffalo.",
    }),
    breed: z.enum(ALL_BREEDS, {
      error: "Please select a valid breed.",
    }),
    gender: z.enum(GENDER_OPTIONS, {
      error: "Please select female or male.",
    }),
    ageYears: z.coerce
      .number({ error: "Age must be a number." })
      .min(0, "Age cannot be negative.")
      .max(30, "Age must be 30 years or less."),
    weightKg: z.coerce
      .number({ error: "Weight must be a number." })
      .min(20, "Weight must be at least 20 kg.")
      .max(1500, "Weight must be 1500 kg or less."),
    milkLitresPerDay: z.coerce
      .number({ error: "Milk yield must be a number." })
      .min(0, "Milk yield cannot be negative.")
      .max(80, "Milk yield must be 80 litres/day or less.")
      .default(0),
    isPregnant: z.boolean().default(false),
    goal: z.enum(["milk", "breeding", "weight"], {
      error: "Please select a goal.",
    }),
  }),
});

export const scanFeedbackSchema = z.object({
  feedback: z.enum(["yes", "no"], {
    error: "Feedback must be yes or no.",
  }),
});
