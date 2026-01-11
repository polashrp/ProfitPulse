import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { db } from '../db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

// Validation schemas
export const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  displayName: z.string().optional(),
});

export interface User {
  id: number;
  username: string;
  email: string;
  roles: string[];
  displayName?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export async function login(username: string, password: string): Promise<User | null> {
  try {
    const [user] = await db.select()
      .from(users)
      .where(eq(users.username, username));
    
    if (!user || !user.passwordHash) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    
    if (!isPasswordValid) {
      return null;
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      displayName: user.displayName || undefined,
      roles: user.roles || ['user']
    };
  } catch (error) {
    console.error('Login error:', error);
    return null;
  }
}

export async function register(userData: z.infer<typeof registerSchema>): Promise<User | null> {
  try {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const [newUser] = await db.insert(users)
      .values({
        username: userData.username,
        email: userData.email,
        passwordHash: hashedPassword,
        displayName: userData.displayName,
      })
      .returning();

    return {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      displayName: newUser.displayName || undefined,
      roles: newUser.roles || ['user']
    };
  } catch (error) {
    console.error('Registration error:', error);
    return null;
  }
}

export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.session?.user) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session?.user?.roles?.includes('admin')) {
    return next();
  }
  res.status(403).json({ error: 'Forbidden' });
}

export function getCurrentUser(req: Request): User | undefined {
  return req.session?.user;
}

export async function changePassword(userId: number, currentPassword: string, newPassword: string): Promise<boolean> {
  try {
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, userId));
    
    if (!user || !user.passwordHash) {
      return false;
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      return false;
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    await db.update(users)
      .set({ passwordHash: newPasswordHash })
      .where(eq(users.id, userId));
    
    return true;
  } catch (error) {
    console.error('Password change error:', error);
    return false;
  }
}
