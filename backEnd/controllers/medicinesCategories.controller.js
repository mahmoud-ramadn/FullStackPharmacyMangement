import MedicinesCategory from "../models/medicinesCategories.js";
export const getMedicinesCategories = async (req, res) => {
  try {
    const { search, page = 1, limit = 5 } = req.query;
    const skip = (page - 1) * limit;
    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ],
      };
    }

    const medicinesCategories = await MedicinesCategory.find(query)
      .skip(skip)
      .limit(Number(limit));
    const total = await MedicinesCategory.countDocuments(query);
    res.status(200).json({
      success: true,
      message: "Medicines Categories fetched successfully",
      data: medicinesCategories,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching medicines categories", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const createMedicinesCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const medicinesCategory = await MedicinesCategory.create({
      name,
      description,
    });
    res.status(201).json({
      success: true,
      message: "Medicines Category created successfully",
      data: medicinesCategory,
    });
  } catch (error) {
    console.error("Error creating medicines category", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getMedicinesCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const medicinesCategory = await MedicinesCategory.findById(id);
    if (!medicinesCategory) {
      return res.status(404).json({ message: "Medicines Category not found" });
    }
    res.status(200).json({
      success: true,
      message: "Medicines Category fetched successfully",
      data: medicinesCategory,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


export const updateMedicinesCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const medicinesCategory = await MedicinesCategory.findByIdAndUpdate(
      id,
      { name, description },
      { new: true },
    );
    if (!medicinesCategory) {
      return res.status(404).json({ message: "Medicines Category not found" });
    }
    res.status(200).json({
      success: true,
      message: "Medicines Category updated successfully",
      data: medicinesCategory,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const deleteMedicinesCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const medicinesCategory = await MedicinesCategory.findByIdAndDelete(id);
    if (!medicinesCategory) {
      return res.status(404).json({ message: "Medicines Category not found" });
    }
    res.status(200).json({
      success: true,
      message: "Medicines Category deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
