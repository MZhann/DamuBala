// api/src/routes/aiFriendRoutes.ts
import { Router } from "express";
import {
  getAIFriendSettings,
  updateAIFriendSettings,
  sendMessageToAIFriend,
  getChatHistory,
} from "../controllers/aiFriendController.js";
import { requireAuth, requireParent, requireOwnChild } from "../middleware/index.js";

const router = Router();

// Settings routes (parent only)
router.get("/settings/:childId", requireAuth, requireParent, requireOwnChild, getAIFriendSettings);
router.put("/settings/:childId", requireAuth, requireParent, requireOwnChild, updateAIFriendSettings);

// Chat routes (child can use, but parent can also view)
router.post("/chat/:childId", requireAuth, requireOwnChild, sendMessageToAIFriend);
router.get("/chat/:childId/history", requireAuth, requireOwnChild, getChatHistory);

export default router;

