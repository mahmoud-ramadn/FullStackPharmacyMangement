import jwt from "jsonwebtoken";
import { ENV } from "../lib/env.js";

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: No token provided" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

export const requirePermissions = (requiredPermissions = []) => {
  return (req, res, next) => {
    // Admins bypass all permission checks
    if (req.user.role === "admin") return next();

    const userPermissions = req.user.permissions || [];
    const missing = requiredPermissions.filter(
      (p) => !userPermissions.includes(p),
    );
    if (missing.length) {
      return res.status(403).json({
        message: "Forbidden: Insufficient permissions",
        required: requiredPermissions,
        missing,
      });
    }
    next();
  };
};
