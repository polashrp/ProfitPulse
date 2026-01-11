export interface SessionUser {
  id: number;
  username: string;
  email: string;
  roles: string[];
  displayName?: string;
}

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}
