import mongoose from "mongoose";

// .env.local se MongoDB connection string lena
const MONGODB_URI = process.env.MONGODB_URI;

// Global object par connection cache karte hain taake Next.js hot-reload
// aur Vercel serverless functions mein bar-bar naya connection na bane
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("Please define MONGODB_URI in .env.local");
  }

  // Agar pehle se connected hai to wohi connection wapas bhej do
  if (cached.conn) {
    return cached.conn;
  }

  // Agar connection ban raha hai to us ka wait karo, naya mat banao
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, { bufferCommands: false })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Error aaye to promise reset karo taake agli request dobara try kar sake
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
