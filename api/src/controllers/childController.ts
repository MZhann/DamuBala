// api/src/controllers/childController.ts
import { Request, Response } from "express";
import { Child, GameSession, EmotionRecord, Achievement, AIFriendSettings, AIFriendMessage } from "../models/index.js";
import type { IChild } from "../models/Child.js";
import { createChildSchema, updateChildSchema } from "../utils/validation.js";
import { ZodError } from "zod";

function serializeChild(child: IChild) {
  return {
    id: child._id,
    name: child.name,
    age: child.age,
    avatar: child.avatar,
    language: child.language,
    hasPin: Boolean(child.pin && child.pin.length > 0),
    totalPoints: child.totalPoints,
    level: child.level,
    currentStreak: child.currentStreak || 0,
    bestStreak: child.bestStreak || 0,
    lastPlayedDate: child.lastPlayedDate || null,
    createdAt: child.createdAt,
  };
}

/**
 * Create a new child profile
 * POST /api/children
 */
export async function createChild(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const data = createChildSchema.parse(req.body);

    const child = new Child({
      parentId: req.user.userId,
      name: data.name,
      age: data.age,
      avatar: data.avatar,
      language: data.language,
      pin: data.pin,
    });

    await child.save();

    res.status(201).json({
      message: "Child profile created",
      child: serializeChild(child),
    });
  } catch (error) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0];
      res.status(400).json({ error: firstIssue?.message || "Validation error" });
      return;
    }
    console.error("Create child error:", error);
    res.status(500).json({ error: "Failed to create child profile" });
  }
}

/**
 * Get all children for the authenticated parent
 * GET /api/children
 */
export async function getChildren(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const children = await Child.find({ parentId: req.user.userId }).sort({
      createdAt: -1,
    });

    res.json({
      children: children.map(serializeChild),
    });
  } catch (error) {
    console.error("Get children error:", error);
    res.status(500).json({ error: "Failed to get children" });
  }
}

/**
 * Get a single child by ID
 * GET /api/children/:id
 */
export async function getChild(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const child = await Child.findOne({
      _id: req.params.id,
      parentId: req.user.userId,
    });

    if (!child) {
      res.status(404).json({ error: "Child not found" });
      return;
    }

    res.json({ child: serializeChild(child) });
  } catch (error) {
    console.error("Get child error:", error);
    res.status(500).json({ error: "Failed to get child" });
  }
}

/**
 * Update a child profile
 * PATCH /api/children/:id
 */
export async function updateChild(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const data = updateChildSchema.parse(req.body);

    // Build update operation, treating empty pin as a removal request
    const setFields: Record<string, unknown> = {};
    const unsetFields: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(data)) {
      if (key === "pin") {
        if (value === "" || value === null) {
          unsetFields.pin = "";
        } else if (typeof value === "string" && value.length > 0) {
          setFields.pin = value;
        }
      } else if (value !== undefined) {
        setFields[key] = value;
      }
    }

    const updateOp: Record<string, unknown> = {};
    if (Object.keys(setFields).length > 0) updateOp.$set = setFields;
    if (Object.keys(unsetFields).length > 0) updateOp.$unset = unsetFields;

    const child = await Child.findOneAndUpdate(
      { _id: req.params.id, parentId: req.user.userId },
      updateOp,
      { new: true },
    );

    if (!child) {
      res.status(404).json({ error: "Child not found" });
      return;
    }

    res.json({
      message: "Child profile updated",
      child: serializeChild(child),
    });
  } catch (error) {
    if (error instanceof ZodError) {
      const firstIssue = error.issues[0];
      res.status(400).json({ error: firstIssue?.message || "Validation error" });
      return;
    }
    console.error("Update child error:", error);
    res.status(500).json({ error: "Failed to update child" });
  }
}

/**
 * Delete a child profile
 * DELETE /api/children/:id
 */
export async function deleteChild(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const child = await Child.findOneAndDelete({
      _id: req.params.id,
      parentId: req.user.userId,
    });

    if (!child) {
      res.status(404).json({ error: "Child not found" });
      return;
    }

    // Remove everything that belonged to the child
    const childId = child._id;
    await Promise.all([
      GameSession.deleteMany({ childId }),
      EmotionRecord.deleteMany({ childId }),
      Achievement.deleteMany({ childId }),
      AIFriendSettings.deleteMany({ childId }),
      AIFriendMessage.deleteMany({ childId }),
    ]);

    res.json({ message: "Child profile deleted" });
  } catch (error) {
    console.error("Delete child error:", error);
    res.status(500).json({ error: "Failed to delete child" });
  }
}

/**
 * Verify child PIN for child mode access
 * POST /api/children/:id/verify-pin
 */
export async function verifyChildPin(req: Request, res: Response): Promise<void> {
  try {
    const { pin } = req.body;

    if (!pin) {
      res.status(400).json({ error: "PIN is required" });
      return;
    }

    const child = await Child.findById(req.params.id);

    if (!child) {
      res.status(404).json({ error: "Child not found" });
      return;
    }

    if (!child.pin) {
      res.json({ valid: true, child: serializeChild(child) });
      return;
    }

    if (child.pin !== pin) {
      res.status(401).json({ error: "Invalid PIN", valid: false });
      return;
    }

    res.json({ valid: true, child: serializeChild(child) });
  } catch (error) {
    console.error("Verify PIN error:", error);
    res.status(500).json({ error: "Failed to verify PIN" });
  }
}
