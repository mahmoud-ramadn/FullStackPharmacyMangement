import mongoose from "mongoose";

const medicinesSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: "",
    },
    imagePublicId: {
      // ✅ add this
      type: String,
      default: "",
    },
    category: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0, // ✅ quantity can't be negative
    },
    price: {
      type: Number,
      required: true,
      min: 0, // ✅ price can't be negative
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    supplier: {
      type: String,
      required: true,
    },
    storeStatus: {
      type: String,
      required: true,
      enum: ["Available", "OutOfStock", "Expired", "Pending"],
      default: "Available", // ✅ sensible default
    },
  },
  { timestamps: true },
);

export default mongoose.model("Medicines", medicinesSchema);
