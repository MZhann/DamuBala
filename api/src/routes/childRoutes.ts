// api/src/routes/childRoutes.ts
import { Router } from "express";
import {
  createChild,
  getChildren,
  getChild,
  updateChild,
  deleteChild,
  verifyChildPin,
} from "../controllers/childController.js";
import { requireAuth, requireParent, requireOwnChild, pinRateLimit } from "../middleware/index.js";

const router = Router();

// All routes require authentication as parent
router.post("/", requireAuth, requireParent, createChild);
router.get("/", requireAuth, requireParent, getChildren);
router.get("/:id", requireAuth, requireParent, requireOwnChild, getChild);
router.patch("/:id", requireAuth, requireParent, requireOwnChild, updateChild);
router.delete("/:id", requireAuth, requireParent, requireOwnChild, deleteChild);

// PIN verification for child mode
router.post("/:id/verify-pin", requireAuth, requireParent, requireOwnChild, pinRateLimit, verifyChildPin);

export default router;

