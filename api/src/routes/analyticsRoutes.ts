// api/src/routes/analyticsRoutes.ts
import { Router } from "express";
import {
  getAnalyticsSummary,
  getRecommendations,
  getWeeklyReport,
  getChatAnalytics,
} from "../controllers/analyticsController.js";
import { requireAuth, requireParent, requireOwnChild } from "../middleware/index.js";

const router = Router();

// All analytics routes require parent authentication
router.get("/summary/:childId", requireAuth, requireParent, requireOwnChild, getAnalyticsSummary);
router.get("/recommendations/:childId", requireAuth, requireParent, requireOwnChild, getRecommendations);
router.get("/weekly-report/:childId", requireAuth, requireParent, requireOwnChild, getWeeklyReport);
router.get("/chat-stats/:childId", requireAuth, requireParent, requireOwnChild, getChatAnalytics);

export default router;

