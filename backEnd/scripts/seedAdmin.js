// scripts/seedAdmin.js
import { setServers } from "node:dns/promises";
import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { ENV } from "../lib/env.js";

// Force use of Google DNS to resolve MongoDB Atlas SRV records
setServers(["8.8.8.8", "8.8.4.4"]);

const seedAdmin = async () => {
  try {
    await mongoose.connect(ENV.MONGO_URI);
    console.log("Connected to MongoDB");

    const existing = await userModel.findOne({ email: "admin@pharmacy.com" });
    if (!existing) {
      await userModel.create({
        name: "Super Admin",
        email: "admin@pharmacy.com",
        password: "Admin123!",
        permissions: Object.values(PERMISSIONS),
        role: "admin",
        isActive: true,
      });
      console.log("✅ Admin created with all permissions");
    } else {
      existing.permissions = Object.values(PERMISSIONS);
      await existing.save();
      console.log("✅ Admin permissions updated to latest");
    }
  } catch (error) {
    console.error("❌ Error seeding admin:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

seedAdmin();
