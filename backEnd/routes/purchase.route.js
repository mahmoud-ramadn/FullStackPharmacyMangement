import express from "express";
import {
  GetPurchases,
  GetPurchase,
  CreatePurchase,
  UpdatePurchase,
  DeletePurchase,
} from "../controllers/purchase.controller.js";
import { authenticate, requirePermissions } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(   "/",    authenticate, requirePermissions(["view_purchase"]),   GetPurchases);
router.get(   "/:id", authenticate, requirePermissions(["view_purchase"]),   GetPurchase);
router.post(  "/",    authenticate, requirePermissions(["create_purchase"]), CreatePurchase);
router.patch( "/:id", authenticate, requirePermissions(["update_purchase"]), UpdatePurchase);
router.delete("/:id", authenticate, requirePermissions(["delete_purchase"]), DeletePurchase);

export default router;
