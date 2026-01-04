import type { Express } from "express";
import type { Server } from "http";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { db } from "./db";
import { activities } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up authentication first
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- Seed Data ---
  async function seedActivities() {
    const existing = await storage.getActivities();
    if (existing.length === 0) {
      console.log("Seeding activities...");
      await db.insert(activities).values([
        {
          title: "Box Breathing",
          type: "breathing",
          durationSeconds: 120,
          content: "Inhale for 4 seconds, hold for 4, exhale for 4, hold for 4. Repeat.",
        },
        {
          title: "Gratitude Prompt",
          type: "writing",
          durationSeconds: 180,
          content: "List 3 things you are grateful for today. Focus on small details.",
        },
        {
          title: "5-4-3-2-1 Grounding",
          type: "mindfulness",
          durationSeconds: 300,
          content: "Acknowledge 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.",
        },
      ]);
    }
  }
  // Call seed on startup (async)
  seedActivities().catch(console.error);


  // --- API Routes ---

  // Middleware to check auth
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Goals
  app.get(api.goals.list.path, requireAuth, async (req: any, res) => {
    const goals = await storage.getGoals(req.user.claims.sub);
    res.json(goals);
  });

  app.post(api.goals.create.path, requireAuth, async (req: any, res) => {
    try {
      const input = api.goals.create.input.parse(req.body);
      const goal = await storage.createGoal({ ...input, userId: req.user.claims.sub });
      res.status(201).json(goal);
    } catch (err) {
        if (err instanceof z.ZodError) {
          res.status(400).json({ message: err.errors[0].message });
        } else {
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
  });

  app.delete(api.goals.delete.path, requireAuth, async (req: any, res) => {
    await storage.deleteGoal(Number(req.params.id), req.user.claims.sub);
    res.sendStatus(204);
  });

  // Habits
  app.get(api.habits.list.path, requireAuth, async (req: any, res) => {
    const habits = await storage.getHabits(req.user.claims.sub);
    res.json(habits);
  });

  app.post(api.habits.create.path, requireAuth, async (req: any, res) => {
    try {
        const input = api.habits.create.input.parse(req.body);
        const habit = await storage.createHabit({ ...input, userId: req.user.claims.sub });
        res.status(201).json(habit);
    } catch (err) {
        if (err instanceof z.ZodError) {
            res.status(400).json({ message: err.errors[0].message });
        } else {
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
  });

  app.post(api.habits.complete.path, requireAuth, async (req: any, res) => {
    try {
        const habit = await storage.completeHabit(Number(req.params.id), req.user.claims.sub);
        res.json(habit);
    } catch (error) {
        res.status(404).json({ message: "Habit not found" });
    }
  });

  // Mood Logs
  app.get(api.moodLogs.list.path, requireAuth, async (req: any, res) => {
    const logs = await storage.getMoodLogs(req.user.claims.sub);
    res.json(logs);
  });

  app.post(api.moodLogs.create.path, requireAuth, async (req: any, res) => {
    try {
        const input = api.moodLogs.create.input.parse(req.body);
        const log = await storage.createMoodLog({ ...input, userId: req.user.claims.sub });
        res.status(201).json(log);
    } catch (err) {
        if (err instanceof z.ZodError) {
            res.status(400).json({ message: err.errors[0].message });
        } else {
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
  });

  // Activities
  app.get(api.activities.list.path, async (req, res) => {
    const acts = await storage.getActivities();
    res.json(acts);
  });

  return httpServer;
}
