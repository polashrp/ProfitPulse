import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  roles: text("roles").array().default(['user']).notNull(),
  displayName: text("display_name"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Foreign key to users.id would ideally be enforced, but keeping simple
  title: text("title").notNull(), // 'Reduce Stress', 'Better Sleep', etc.
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  streak: integer("streak").default(0),
  completedToday: boolean("completed_today").default(false), // Reset daily via logic
  lastCompletedAt: timestamp("last_completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const moodLogs = pgTable("mood_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  emoji: text("emoji").notNull(), // 🌤️, 🌧️, etc.
  note: text("note"),
  rating: integer("rating").notNull(), // 1-5 scale for charting
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(), // 'Box Breathing', 'Gratitude Prompt'
  type: text("type").notNull(), // 'breathing', 'writing', 'reading'
  durationSeconds: integer("duration_seconds").default(120),
  content: text("content").notNull(), // Instructions or prompt text
  isBuiltIn: boolean("is_built_in").default(true),
});

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertGoalSchema = createInsertSchema(goals).omit({ id: true, createdAt: true });
export const insertHabitSchema = createInsertSchema(habits).omit({ id: true, streak: true, completedToday: true, lastCompletedAt: true, createdAt: true });
export const insertMoodLogSchema = createInsertSchema(moodLogs).omit({ id: true, createdAt: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true, isBuiltIn: true });

// Types
export type User = typeof users.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type Habit = typeof habits.$inferSelect;
export type MoodLog = typeof moodLogs.$inferSelect;
export type Activity = typeof activities.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type InsertMoodLog = z.infer<typeof insertMoodLogSchema>;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
