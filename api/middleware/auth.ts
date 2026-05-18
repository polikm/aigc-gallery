import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.warn('[WARN] JWT_SECRET environment variable is not set. Using a random secret for this session. This is insecure for production!');
}
const effectiveSecret = JWT_SECRET || crypto.randomUUID();

export interface AuthRequest extends Request {
  admin?: { id: number; username: string };
}

export function generateToken(admin: { id: number; username: string }): string {
  return jwt.sign(admin, effectiveSecret, { expiresIn: '7d' });
}

export function verifyToken(token: string): { id: number; username: string } | null {
  try {
    return jwt.verify(token, effectiveSecret) as { id: number; username: string };
  } catch {
    return null;
  }
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: '未提供认证令牌' });
    return;
  }

  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  if (!decoded) {
    res.status(401).json({ error: '认证令牌无效或已过期' });
    return;
  }

  req.admin = decoded;
  next();
}
