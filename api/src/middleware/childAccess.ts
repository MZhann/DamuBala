// api/src/middleware/childAccess.ts
import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import { Child } from "../models/index.js";

/**
 * Allows the request only if the child belongs to the authenticated parent.
 * Must be used after requireAuth. Reads the child ID from the route params
 * (`childId` or `id`) or, for POST endpoints without it, from the body.
 */
export async function requireOwnChild(req: Request, res: Response, next: NextFunction): Promise<void> {
  const childId = req.params.childId ?? req.params.id ?? req.body?.childId;

  if (typeof childId !== "string" || !isValidObjectId(childId)) {
    res.status(404).json({ error: "Child not found" });
    return;
  }

  const owned = await Child.exists({ _id: childId, parentId: req.user?.userId });
  if (!owned) {
    res.status(404).json({ error: "Child not found" });
    return;
  }

  next();
}
