// models/user.model.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { PERMISSIONS } from "../constants/permissions.js";



const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    image: { type: String },
    permissions: [
      {
        type: String,
        enum: Object.values(PERMISSIONS),
        default: [],
      },
    ],
    isActive: { type: Boolean, default: true },
    // Optional: keep role for UI display only (not for auth)
    role: {
      type: String,
      enum: ["admin", "pharmacist", "cashier"],
      default: "pharmacist",
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema);
