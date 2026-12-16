import mongoose from "mongoose";
import { ALL_BREEDS, GENDER_OPTIONS, SPECIES_OPTIONS } from "@/lib/constants";

// Animal profile schema: har animal kisi ek userId se linked hota hai
const AnimalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 80,
  },
  species: {
    type: String,
    enum: SPECIES_OPTIONS,
    required: true,
  },
  breed: {
    type: String,
    enum: ALL_BREEDS,
    required: true,
  },
  gender: {
    type: String,
    enum: GENDER_OPTIONS,
    required: true,
  },
  ageYears: {
    type: Number,
    required: true,
    min: 0,
    max: 30,
  },
  weightKg: {
    type: Number,
    required: true,
    min: 20,
    max: 1500,
  },
  milkLitresPerDay: {
    type: Number,
    default: 0,
    min: 0,
    max: 80,
  },
  isPregnant: {
    type: Boolean,
    default: false,
  },
  goal: {
    type: String,
    enum: ["milk", "breeding", "weight"],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Animal || mongoose.model("Animal", AnimalSchema);
