import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { ENV } from "../lib/env.js";

export const register = async (req, res) => {
  try {
    const { name, email, password, permissions, role, isActive } =
      req.body || {};
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }
    const exist = await userModel.findOne({ email });
    if (exist) {
      return res.status(400).json({ message: "User already exists" });
    }
    const user = await userModel.create({
      name,
      email,
      password,
      permissions: permissions || [],
      role: role || "pharmacist",
      isActive: isActive !== undefined ? isActive : true,
    });
    const userResponse = user.toObject();
    delete userResponse.password;
    return res
      .status(201)
      .json({ message: "User created successfully", user: userResponse });
  } catch (error) {
    console.error("Registration error details:", error);
    // Send back the actual error message for development
    return res.status(500).json({
      message: "Internal Server Error",
      error: error.message, // remove in production
      stack: error.stack, // remove in production
    });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    if (!user.isActive) {
      return res.status(401).json({ message: "Account disabled" });
    }
    // Generate JWT with userId and permissions
    const token = jwt.sign(
      { userId: user._id, permissions: user.permissions, role: user.role },
      ENV.JWT_SECRET,
      { expiresIn: "1d" },
    );
    // Return user data (without password) + token
    const userResponse = user.toObject();
    delete userResponse.password;
    res.json({
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// GET /auth/me — returns fresh user data (so frontend can sync permissions)
export const getMe = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (error) {
    console.error("getMe error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
