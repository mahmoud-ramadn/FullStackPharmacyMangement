import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
    },
    paymentType: {
      type: String,
      enum: ["نقدي", "آجل"], // Cash or Credit
      required: true,
    },
    notes: {
      type: String,
      default: "",
    },
    // New fields
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    outstandingBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastOrder: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Supplier", supplierSchema);
