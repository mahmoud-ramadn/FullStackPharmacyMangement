import express from "express";
import { upload } from "../lib/cloundinary.js";
import {
  GetMedicines,
  CreateMedicines,
  UpdateMedicines,
  DeleteMedicines,
  GetMedicine,
} from "../controllers/medicines.controller.js";
import { authenticate, requirePermissions } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/",    authenticate, requirePermissions(["view_store"]),   GetMedicines);
router.get("/:id", authenticate, requirePermissions(["view_store"]),   GetMedicine);
router.post("/",   authenticate, requirePermissions(["create_store"]), upload.single("image"), CreateMedicines);
router.put("/:id", authenticate, requirePermissions(["update_store"]), upload.single("image"), UpdateMedicines);
router.delete("/:id", authenticate, requirePermissions(["delete_store"]), DeleteMedicines);

export default router;
