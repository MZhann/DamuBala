// api/src/routes/gameRoutes.ts
import { Router } from "express";
import { requireAuth, requireParent, requireOwnChild } from "../middleware/index.js";
import {
  saveGameSession,
  getGameSessions,
  getAchievements,
} from "../controllers/gameController.js";

const router = Router();

// Child mode runs inside the parent's session, so every request carries the token
router.use(requireAuth, requireParent);

// Save game session (called from child mode)
router.post("/sessions", requireOwnChild, saveGameSession);

// Get game history for a child
router.get("/sessions/:childId", requireOwnChild, getGameSessions);

// Get achievements for a child
router.get("/achievements/:childId", requireOwnChild, getAchievements);

export default router;

