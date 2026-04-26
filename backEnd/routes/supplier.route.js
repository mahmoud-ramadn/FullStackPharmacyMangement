import express from "express";
import {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  toggleSupplierStatus,
} from "../controllers/supplier.controller.js";
import { authenticate, requirePermissions } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/",            authenticate, requirePermissions(["view_supplier"]),   getSuppliers);
router.get("/:id",         authenticate, requirePermissions(["view_supplier"]),   getSupplierById);
router.post("/",           authenticate, requirePermissions(["create_supplier"]), createSupplier);
router.put("/:id",         authenticate, requirePermissions(["update_supplier"]), updateSupplier);
router.delete("/:id",      authenticate, requirePermissions(["delete_supplier"]), deleteSupplier);
router.patch("/:id/status",authenticate, requirePermissions(["update_supplier"]), toggleSupplierStatus);

export default router;
