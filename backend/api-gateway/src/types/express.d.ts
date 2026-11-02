export interface AuthUser {
  id: string;
  roles: string[];
  permissions: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

declare module 'http' {
  interface IncomingMessage {
    user?: AuthUser;
  }
}
