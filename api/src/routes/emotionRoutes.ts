// api/src/routes/emotionRoutes.ts
import { Router } from "express";
import { requireAuth, requireParent, requireOwnChild } from "../middleware/index.js";
import {
  saveEmotion,
  getEmotions,
  getEmotionSummary,
} from "../controllers/emotionController.js";

const router = Router();

router.use(requireAuth, requireParent);

// Save emotion (called from child mode / CV integration)
router.post("/", requireOwnChild, saveEmotion);

// Get emotion history
router.get("/:childId", requireOwnChild, getEmotions);

// Get emotion summary
router.get("/:childId/summary", requireOwnChild, getEmotionSummary);

export default router;

