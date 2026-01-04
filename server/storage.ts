import { db } from "./db";
import {
  users, goals, habits, moodLogs, activities,
  type User, type InsertUser,
  type Goal, type InsertGoal,
  type Habit, type InsertHabit,
  type MoodLog, type InsertMoodLog,
  type Activity
} from "@shared/schema";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Goals
  getGoals(userId: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal & { userId: string }): Promise<Goal>;
  deleteGoal(id: number, userId: string): Promise<void>;

  // Habits
  getHabits(userId: string): Promise<Habit[]>;
  createHabit(habit: InsertHabit & { userId: string }): Promise<Habit>;
  completeHabit(id: number, userId: string): Promise<Habit>;

  // Mood Logs
  getMoodLogs(userId: string): Promise<MoodLog[]>;
  createMoodLog(log: InsertMoodLog & { userId: string }): Promise<MoodLog>;

  // Activities
  getActivities(): Promise<Activity[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Goals
  async getGoals(userId: string): Promise<Goal[]> {
    return await db.select().from(goals).where(eq(goals.userId, userId));
  }

  async createGoal(goal: InsertGoal & { userId: string }): Promise<Goal> {
    const [newGoal] = await db.insert(goals).values(goal).returning();
    return newGoal;
  }

  async deleteGoal(id: number, userId: string): Promise<void> {
    await db.delete(goals).where(and(eq(goals.id, id), eq(goals.userId, userId)));
  }

  // Habits
  async getHabits(userId: string): Promise<Habit[]> {
    return await db.select().from(habits).where(eq(habits.userId, userId));
  }

  async createHabit(habit: InsertHabit & { userId: string }): Promise<Habit> {
    const [newHabit] = await db.insert(habits).values(habit).returning();
    return newHabit;
  }

  async completeHabit(id: number, userId: string): Promise<Habit> {
    const [habit] = await db.select().from(habits).where(and(eq(habits.id, id), eq(habits.userId, userId)));
    if (!habit) throw new Error("Habit not found");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const updates: Partial<Habit> = {
      completedToday: true,
      lastCompletedAt: new Date(),
    };

    // If already completed today, don't increment streak
    if (!habit.completedToday) {
        updates.streak = (habit.streak || 0) + 1;
    }

    const [updated] = await db.update(habits)
      .set(updates)
      .where(eq(habits.id, id))
      .returning();
    return updated;
  }

  // Mood Logs
  async getMoodLogs(userId: string): Promise<MoodLog[]> {
    // Get last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return await db.select()
      .from(moodLogs)
      .where(and(
        eq(moodLogs.userId, userId),
        gte(moodLogs.createdAt, sevenDaysAgo)
      ))
      .orderBy(desc(moodLogs.createdAt));
  }

  async createMoodLog(log: InsertMoodLog & { userId: string }): Promise<MoodLog> {
    const [newLog] = await db.insert(moodLogs).values(log).returning();
    return newLog;
  }

  // Activities
  async getActivities(): Promise<Activity[]> {
    return await db.select().from(activities);
  }
}

export const storage = new DatabaseStorage();
