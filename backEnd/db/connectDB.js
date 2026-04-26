import mongoose from "mongoose";
import { ENV } from "../lib/env.js";

export const connectDB = async () => {
  const { MONGO_URI } = ENV;
  try {
    await mongoose.connect(MONGO_URI).then(() => {
      console.log("MongoDB connected successfully");
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};


