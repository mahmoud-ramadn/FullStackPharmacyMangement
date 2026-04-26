import express from "express";
import {
  GetSales,
  CreateSale,
  UpdateSale,
  DeleteSale,
  GetSale,
} from "../controllers/sales.controller.js";
import { authenticate, requirePermissions } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/",    authenticate, requirePermissions(["view_sale"]),   GetSales);
router.get("/:id", authenticate, requirePermissions(["view_sale"]),   GetSale);
router.post("/",   authenticate, requirePermissions(["create_sale"]), CreateSale);
router.put("/:id", authenticate, requirePermissions(["update_sale"]), UpdateSale);
router.delete("/:id", authenticate, requirePermissions(["delete_sale"]), DeleteSale);

export default router;
