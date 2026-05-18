import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, changePassword, getLoginLogs } from '../services/authService.js';
import { generateToken, authMiddleware } from '../middleware/auth.js';
import type { AuthRequest } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: '登录尝试过于频繁，请稍后再试' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: '请提供账号和密码' });
    return;
  }

  const admin = login(username, password);
  if (!admin) {
    res.status(401).json({ error: '账号或密码错误' });
    return;
  }

  const token = generateToken(admin);
  res.json({ token, admin });
});

router.get('/me', authMiddleware, (req: AuthRequest, res) => {
  res.json(req.admin);
});

router.post('/change-password', authMiddleware, (req: AuthRequest, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    res.status(400).json({ error: '请提供旧密码和新密码' });
    return;
  }
  const success = changePassword(req.admin!.username, oldPassword, newPassword);
  if (!success) {
    res.status(400).json({ error: '旧密码错误' });
    return;
  }
  res.json({ success: true });
});

router.get('/login-logs', authMiddleware, (_req, res) => {
  res.json({ logs: getLoginLogs(50) });
});

export default router;
