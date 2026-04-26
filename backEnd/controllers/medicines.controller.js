import Medicines from "../models/Medicines.js";
import { cloudinary } from "../lib/cloundinary.js";

export async function GetMedicines(req, res) {
  try {
    const { search, page = 1, limit = 5 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { category: { $regex: search, $options: "i" } },
          { supplier: { $regex: search, $options: "i" } },
        ],
      };
    }

    const medicines = await Medicines.find(query)
      .skip(skip)
      .limit(Number(limit));
    const total = await Medicines.countDocuments(query);

    res.status(200).json({
      success: true,
      data: medicines,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching medicines:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}

export async function GetMedicine(req, res) {
  try {
    const { id } = req.params;
    const medicine = await Medicines.findById(id);
    if (!medicine)
      return res.status(404).json({ message: "Medicine not found" });
    res.status(200).json(medicine);
  } catch (error) {
    console.error("Error fetching medicine:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function CreateMedicines(req, res) {
  try {
    const {
      name,
      category,
      quantity,
      price,
      expiryDate,
      supplier,
      storeStatus,
    } = req.body;

    const medicine = new Medicines({
      name,
      category,
      quantity,
      price,
      expiryDate,
      supplier,
      storeStatus,
      image: req.file?.path || "", // ✅ Cloudinary URL
      imagePublicId: req.file?.filename || "", // ✅ for deletion later
    });

    await medicine.save();
    res
      .status(201)
      .json({ message: "Medicine created successfully", data: medicine });
  } catch (error) {
    console.error("Error creating medicine:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function UpdateMedicines(req, res) {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      quantity,
      price,
      expiryDate,
      supplier,
      storeStatus,
    } = req.body;

    const medicine = await Medicines.findById(id);
    if (!medicine)
      return res.status(404).json({ message: "Medicine not found" });

    // ✅ delete old image from Cloudinary if new one uploaded
    if (req.file && medicine.imagePublicId) {
      await cloudinary.uploader.destroy(medicine.imagePublicId);
    }

    const updated = await Medicines.findByIdAndUpdate(
      id,
      {
        name,
        category,
        quantity,
        price,
        expiryDate,
        supplier,
        storeStatus,
        ...(req.file && {
          image: req.file.path, // ✅ new Cloudinary URL
          imagePublicId: req.file.filename,
        }),
      },
      { new: true },
    );

    res.status(200).json(updated);
  } catch (error) {
    console.error("Error updating medicine:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function DeleteMedicines(req, res) {
  try {
    const { id } = req.params;
    const medicine = await Medicines.findByIdAndDelete(id);
    if (!medicine)
      return res.status(404).json({ message: "Medicine not found" });

    // ✅ delete image from Cloudinary on medicine delete
    if (medicine.imagePublicId) {
      await cloudinary.uploader.destroy(medicine.imagePublicId);
    }

    res.status(200).json({ message: "Medicine deleted successfully" });
  } catch (error) {
    console.error("Error deleting medicine:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
