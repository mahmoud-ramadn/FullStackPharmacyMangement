import express from "express";
import {
  getMedicinesCategories,
  createMedicinesCategory,
  updateMedicinesCategory,
  deleteMedicinesCategory,
  getMedicinesCategory,
} from "../controllers/medicinesCategories.controller.js";
import { authenticate, requirePermissions } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/",           authenticate, requirePermissions(["view_category"]),   getMedicinesCategories);
router.get("/:id",        authenticate, requirePermissions(["view_category"]),   getMedicinesCategory);
router.post("/create",    authenticate, requirePermissions(["create_category"]), createMedicinesCategory);
router.put("/update/:id", authenticate, requirePermissions(["update_category"]), updateMedicinesCategory);
router.delete("/delete/:id", authenticate, requirePermissions(["delete_category"]), deleteMedicinesCategory);

export default router;
