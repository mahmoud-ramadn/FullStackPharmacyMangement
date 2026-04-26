// routes/user.route.js
import express from "express";
import userModel from "../models/user.model.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { upload, cloudinary } from "../lib/cloundinary.js";
import {
  authenticate,
  requirePermissions,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// GET all users
router.get(
  "/",
  authenticate,
  requirePermissions([PERMISSIONS.VIEW_USERS]),
  async (req, res) => {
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

      const users = await userModel.find(query).skip(skip).limit(Number(limit));
      const total = await userModel.countDocuments(query);
      res.json({
        success: true,
        data: users,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

// GET single user
router.get(
  "/:id",
  authenticate,
  requirePermissions([PERMISSIONS.VIEW_USERS]),
  async (req, res) => {
    try {
      const user = await userModel.findById(req.params.id).select("-password");
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

// POST create user
router.post(
  "/",
  authenticate,
  requirePermissions([PERMISSIONS.CREATE_USER]),
  upload.single("image"), // ✅ image upload
  async (req, res) => {
    try {
      const { name, email, password, permissions, role, isActive } = req.body;

      if (!name || !email || !password)
        return res
          .status(400)
          .json({ message: "name, email and password are required" });

      const existing = await userModel.findOne({ email });
      if (existing)
        return res.status(400).json({ message: "Email already exists" });

      const user = await userModel.create({
        name,
        email,
        password,
        image: req.file?.path || "", // ✅ Cloudinary URL
        imagePublicId: req.file?.filename || "", // ✅ for deletion
        permissions: permissions || [],
        role: role || "pharmacist",
        isActive: isActive !== undefined ? isActive : true,
      });

      const userResponse = user.toObject();
      delete userResponse.password;
      res.status(201).json(userResponse);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

router.put(
  "/:id",
  authenticate,
  requirePermissions([PERMISSIONS.UPDATE_USER]),
  upload.single("image"),
  async (req, res) => {
    try {
      const { name, email, permissions, role, isActive, password } = req.body;

      const user = await userModel.findById(req.params.id);
      if (!user) return res.status(404).json({ message: "User not found" });

      // ✅ delete old image from Cloudinary if new one uploaded
      if (req.file && user.imagePublicId) {
        await cloudinary.uploader.destroy(user.imagePublicId);
      }

      if (name) user.name = name;
      if (email) user.email = email;
      if (permissions) user.permissions = permissions;
      if (role) user.role = role;
      if (isActive !== undefined) user.isActive = isActive;
      if (password) user.password = password; // ✅ pre-save hook hashes it
      if (req.file) {
        user.image = req.file.path; // ✅ new Cloudinary URL
        user.imagePublicId = req.file.filename;
      }

      await user.save();
      const userResponse = user.toObject();
      delete userResponse.password;
      res.json(userResponse);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

// DELETE user
router.delete(
  "/:id",
  authenticate,
  requirePermissions([PERMISSIONS.DELETE_USER]),
  async (req, res) => {
    try {
      const user = await userModel.findByIdAndDelete(req.params.id);
      if (!user) return res.status(404).json({ message: "User not found" });

      // ✅ delete image from Cloudinary on user delete
      if (user.imagePublicId) {
        await cloudinary.uploader.destroy(user.imagePublicId);
      }

      res.json({ success: true, message: "User deleted successfully" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

export default router;
